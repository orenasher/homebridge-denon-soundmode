'use strict';
const net = require('net');
const dgram = require('dgram');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PLUGIN = '@orenasher/homebridge-denon-soundmode';
const PLATFORM = 'DenonSoundMode';
const AZS = 'ALL ZONE STEREO';
const DEFAULT_VOLUME_LIMIT = 50;

const INPUTS = [
  { name: 'TV Audio', code: 'TV' },
  { name: 'CBL/SAT', code: 'SAT/CBL' },
  { name: 'DVD', code: 'DVD' },
  { name: 'Blu-Ray', code: 'BD' },
  { name: 'Game', code: 'GAME' },
  { name: 'AUX1', code: 'AUX1' },
  { name: 'AUX2', code: 'AUX2' },
  { name: 'Media Player', code: 'MPLAY' },
  { name: 'CD', code: 'CD' },
  { name: 'Tuner', code: 'TUNER' },
  { name: 'HEOS Music', code: 'NET' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Receiver "SI" codes for the input names the receiver reports over HTTP.
const SI_MAP = {
  'TV AUDIO': 'TV', 'CBL/SAT': 'SAT/CBL', 'DVD': 'DVD', 'BLU-RAY': 'BD', 'GAME': 'GAME',
  'AUX1': 'AUX1', 'AUX2': 'AUX2', 'MEDIA PLAYER': 'MPLAY', 'CD': 'CD', 'TUNER': 'TUNER',
  'NETWORK': 'NET', 'ONLINE MUSIC': 'NET', 'HEOS MUSIC': 'NET', 'BLUETOOTH': 'BT',
  'PHONO': 'PHONO', 'INTERNET RADIO': 'IRADIO', 'USB': 'USB/IPOD', 'USB/IPOD': 'USB/IPOD',
};

function discoverReceivers(ms) {
  return new Promise((resolve) => {
    const found = new Set();
    let sock;
    try { sock = dgram.createSocket({ type: 'udp4', reuseAddr: true }); } catch (e) { resolve([]); return; }
    sock.on('error', () => {});
    sock.on('message', (buf, rinfo) => { if (/denon|marantz/i.test(buf.toString())) found.add(rinfo.address); });
    const msg = Buffer.from([
      'M-SEARCH * HTTP/1.1', 'HOST: 239.255.255.250:1900', 'MAN: "ssdp:discover"', 'MX: 2',
      'ST: urn:schemas-denon-com:device:ACT-Denon:1', '', '',
    ].join('\r\n'));
    sock.bind(() => {
      const go = () => { try { sock.send(msg, 1900, '239.255.255.250'); } catch (e) { /* ignore */ } };
      go(); setTimeout(go, 800);
    });
    setTimeout(() => { try { sock.close(); } catch (e) { /* ignore */ } resolve([...found].sort()); }, ms);
  });
}

function httpGet(host, port, p, ms, hops) {
  return new Promise((resolveRaw, rejectRaw) => {
    let settled = false;
    let hard = null;
    const resolve = (v) => { if (!settled) { settled = true; clearTimeout(hard); resolveRaw(v); } };
    const reject = (e) => { if (!settled) { settled = true; clearTimeout(hard); rejectRaw(e); } };
    // hard stop: a receiver that stops answering in the middle can never block the plugin
    hard = setTimeout(() => reject(new Error('timeout')), (ms || 5000) * 2 + 2000);
    const get = (mod, opts, left) => {
      const req = mod.get(opts, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && left > 0) {
          res.resume();
          let u;
          try { u = new URL(res.headers.location, 'http://' + opts.host + ':' + opts.port + opts.path); } catch (e) { reject(e); return; }
          const https = u.protocol === 'https:';
          get(https ? require('https') : http, {
            host: u.hostname, port: u.port || (https ? 443 : 80), path: u.pathname + u.search, timeout: ms, rejectUnauthorized: false,
          }, left - 1);
          return;
        }
        if (res.statusCode !== 200) { res.resume(); reject(new Error('HTTP ' + res.statusCode)); return; }
        let d = '';
        res.setEncoding('utf8');
        res.on('data', (c) => { d += c; if (d.length > 2000000) { res.destroy(); reject(new Error('answer too long')); } });
        res.on('end', () => resolve(d));
        res.on('aborted', () => reject(new Error('receiver cut the answer short')));
        res.on('error', reject);
        res.on('close', () => { if (!res.complete) reject(new Error('receiver cut the answer short')); });
      });
      req.on('timeout', () => req.destroy(new Error('timeout')));
      req.on('error', reject);
    };
    get(http, { host, port, path: p, timeout: ms }, hops === undefined ? 3 : hops);
  });
}

function xmlBlock(xml, tag) {
  const m = xml.match(new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>'));
  return m ? m[1] : '';
}
function xmlLeaves(str) {
  const out = [];
  const re = /<value>([^<]*)<\/value>/g;
  let m;
  while ((m = re.exec(str))) out.push(m[1].trim());
  return out;
}

// Second way to read the inputs: ask over Telnet (SSFUN = names, SSSOD = used/deleted).
// Used when the receiver's web page refuses the request (for example HTTP 403).
function fetchInputsTelnet(host, port) {
  return new Promise((resolve, reject) => {
    const s = net.connect(port, host);
    let buf = '';
    const names = [];
    const del = {};
    let endFun = false;
    let endSod = false;
    let finished = false;
    let timer = null;
    const finish = (err) => {
      if (finished) return;
      finished = true; clearTimeout(timer); s.destroy();
      if (err) { reject(err); return; }
      const out = [];
      for (const n of names) {
        if (del[n.code] === 'DEL' || out.some((o) => o.code === n.code)) continue;
        out.push(n);
      }
      if (!out.length) reject(new Error('Telnet: no inputs in the reply'));
      else resolve(out);
    };
    timer = setTimeout(() => finish(), 4000);
    s.on('error', (e) => finish(e));
    s.on('connect', () => {
      s.write('SSFUN ?\r');
      setTimeout(() => { if (!finished) s.write('SSSOD ?\r'); }, 400);
    });
    s.on('data', (d) => {
      buf += d.toString('latin1');
      const parts = buf.split(/[\r\n]+/);
      buf = parts.pop();
      for (const l of parts) {
        let m;
        if (/^SSFUN\s*END/.test(l)) endFun = true;
        else if (/^SSSOD\s*END/.test(l)) endSod = true;
        else if ((m = l.match(/^SSFUN(\S+)\s+(.+)$/))) {
          if (/^[A-Z0-9./]+$/.test(m[1])) names.push({ code: m[1], name: m[2].trim() });
        } else if ((m = l.match(/^SSSOD(\S+)\s+(USE|DEL)$/))) del[m[1]] = m[2];
        if (endFun && endSod) finish();
      }
    });
  });
}
async function fetchInputs(host, telnetPort) {
  let xml = '';
  const errs = [];
  for (const port of [8080, 80]) {
    try {
      xml = await httpGet(host, port, '/goform/formMainZone_MainZoneXml.xml?_=' + Date.now(), 4000);
      if (xml.indexOf('InputFuncList') >= 0) break;
      errs.push('port ' + port + ': no input list in reply');
    } catch (e) { errs.push('port ' + port + ': ' + e.message); }
  }
  if (xml.indexOf('InputFuncList') < 0) {
    try {
      return await fetchInputsTelnet(host, telnetPort || 23);
    } catch (e) { errs.push('telnet: ' + e.message); }
    throw new Error(errs.join('; '));
  }
  const funcs = xmlLeaves(xmlBlock(xml, 'InputFuncList'));
  let names = xmlLeaves(xmlBlock(xml, 'RenameSource'));
  let del = xmlLeaves(xmlBlock(xml, 'SourceDelete'));
  if (names.length !== funcs.length) names = funcs.slice();
  if (del.length !== funcs.length) del = funcs.map(() => 'USE');
  const out = [];
  funcs.forEach((f, i) => {
    const code = SI_MAP[f.toUpperCase()];
    if (code && del[i] !== 'DEL' && !out.some((o) => o.code === code)) out.push({ name: names[i] || f, code });
  });
  return out;
}

function heos(host, cmd, ms) {
  return new Promise((resolve, reject) => {
    const s = net.connect(1255, host);
    let buf = '';
    let done = false;
    let t = null;
    const end = (err, val) => {
      if (done) return;
      done = true; clearTimeout(t); s.destroy();
      if (err) reject(err); else resolve(val);
    };
    t = setTimeout(() => end(new Error('HEOS timeout')), ms || 6000);
    s.on('connect', () => s.write('heos://' + cmd + '\r\n'));
    s.on('error', (e) => end(e));
    s.on('data', (d) => {
      buf += d.toString('utf8');
      const lines = buf.split(/\r\n/);
      buf = lines.pop();
      for (const l of lines) {
        let j;
        try { j = JSON.parse(l); } catch (e) { continue; }
        if (!j.heos || j.heos.command !== cmd.split('?')[0]) continue;
        if (/command under process/.test(j.heos.message || '')) continue;
        if (j.heos.result === 'fail') { end(new Error(j.heos.message || 'HEOS failed')); return; }
        end(null, j);
        return;
      }
    });
  });
}

// model, firmware and name from HEOS (works on Denon and Marantz HEOS models)
async function receiverInfo(host) {
  const r = await heos(host, 'player/get_players', 4000);
  const list = Array.isArray(r.payload) ? r.payload : [];
  const p = list.find((x) => x && x.ip === host) || list[0];
  return p ? { model: p.model || '', version: p.version || '', name: p.name || '', pid: p.pid } : null;
}

// "Test connection": talks to the receiver the same way the plugin does and reports what answered
function testTelnet(host, port) {
  return new Promise((resolve) => {
    const out = { ok: false, power: null, volume: null, mode: null, input: null };
    let buf = '';
    let s;
    let finished = false;
    const done = (err) => {
      if (finished) return; finished = true;
      try { s.destroy(); } catch (e) { /* ignore */ }
      if (err) out.error = err.message;
      resolve(out);
    };
    try { s = net.connect(port, host); } catch (e) { done(e); return; }
    const t = setTimeout(() => done(out.ok ? null : new Error('no answer')), 3500);
    s.on('error', (e) => { clearTimeout(t); done(e); });
    s.on('connect', () => {
      ['PW?', 'MV?', 'MS?', 'SI?'].forEach((c, i) => setTimeout(() => { try { s.write(c + '\r'); } catch (e) { /* ignore */ } }, i * 250));
    });
    s.on('data', (d) => {
      buf += d.toString('utf8');
      const lines = buf.split('\r'); buf = lines.pop();
      for (const l of lines) {
        out.ok = true;
        if (/^PW/.test(l)) out.power = l.slice(2);
        else if (/^MV\d/.test(l)) out.volume = l.slice(2);
        else if (/^MS/.test(l)) out.mode = l.slice(2);
        else if (/^SI/.test(l)) out.input = l.slice(2);
      }
      if (out.power && out.volume && out.mode && out.input) { clearTimeout(t); done(null); }
    });
  });
}
async function testReceiver(host, port) {
  const res = { host, telnet: await testTelnet(host, Number(port) || 23), heos: null };
  try { res.heos = await receiverInfo(host); } catch (e) { res.heosError = e.message; }
  return res;
}

async function fetchStations(host) {
  const r = await heos(host, 'browse/browse?sid=1028');
  return (r.payload || []).filter((x) => x && x.name).map((x, i) => ({ name: x.name, preset: i + 1 }));
}

// Asks the receiver what it has: every input it reports and the HEOS favorites.
// Used by the "Scan now" button of the settings screen.
async function scanReceiver(host, telnetPort) {
  const out = { reported: [], stations: [], errors: [] };
  try { out.reported = await fetchInputs(host, telnetPort); } catch (e) { out.errors.push('Inputs: ' + e.message); }
  try { out.stations = await fetchStations(host); } catch (e) { out.errors.push('HEOS: ' + e.message); }
  return out;
}

// Ready-made sound mode groups (templates). Same grouping, order and ids as the
// hand-made groups: the position of a mode is its fixed slot (the HomeKit subtype),
// so switching a mode on or off or renaming it never moves the other switches and
// automations keep working. All Zone Stereo takes the slot after the last mode.
const TEMPLATES = [
  { key: 'movie', name: 'DENON MOVIE', modes: [
    { key: 'stereo', name: 'Stereo', command: 'STEREO' },
    { key: 'dolby', name: 'Dolby Surround', command: 'DOLBY DIGITAL', match: '^DOLBY' },
    { key: 'neural', name: 'DTS Neural:X', command: 'DTS SURROUND', match: '^(NEURAL:X|DTS)' },
    { key: 'virtualx', name: 'DTS Virtual:X', match: '^VIRTUAL:X$' },
    { key: 'mch', name: 'Multi Ch Stereo', command: 'MCH STEREO' },
    { key: 'mono', name: 'Mono Movie', command: 'MONO MOVIE' },
    { key: 'virtual', name: 'Virtual', command: 'VIRTUAL' },
  ] },
  { key: 'music', name: 'DENON MUSIC', modes: [
    { key: 'stereo', name: 'Stereo', command: 'STEREO' },
    { key: 'dolby', name: 'Dolby Surround', command: 'DOLBY DIGITAL', match: '^DOLBY' },
    { key: 'neural', name: 'DTS Neural:X', command: 'DTS SURROUND', match: '^(NEURAL:X|DTS)' },
    { key: 'virtualx', name: 'DTS Virtual:X', match: '^VIRTUAL:X$' },
    { key: 'mch', name: 'Multi Ch Stereo', command: 'MCH STEREO' },
    { key: 'rock', name: 'Rock Arena', command: 'ROCK ARENA' },
    { key: 'jazz', name: 'Jazz Club', command: 'JAZZ CLUB' },
    { key: 'matrix', name: 'Matrix', command: 'MATRIX' },
    { key: 'virtual', name: 'Virtual', command: 'VIRTUAL' },
  ] },
  { key: 'game', name: 'DENON GAME', modes: [
    { key: 'stereo', name: 'Stereo', command: 'STEREO' },
    { key: 'dolby', name: 'Dolby Surround', command: 'DOLBY DIGITAL', match: '^DOLBY' },
    { key: 'neural', name: 'DTS Neural:X', command: 'DTS SURROUND', match: '^(NEURAL:X|DTS)' },
    { key: 'virtualx', name: 'DTS Virtual:X', match: '^VIRTUAL:X$' },
    { key: 'mch', name: 'Multi Ch Stereo', command: 'MCH STEREO' },
    { key: 'videogame', name: 'Video Game', command: 'VIDEO GAME' },
    { key: 'virtual', name: 'Virtual', command: 'VIRTUAL' },
  ] },
  { key: 'pure', name: 'DENON PURE', modes: [
    { key: 'direct', name: 'Direct', command: 'DIRECT' },
    { key: 'puredirect', name: 'Pure Direct', command: 'PURE DIRECT' },
    { key: 'auto', name: 'Auto', command: 'AUTO', stateless: true },
  ] },
  // other models: untested on the X2400H, so it is off until you switch it on; fix a command in the arrow panel if your model differs
  { key: 'atmos', name: 'DENON ATMOS AURO', defaultOff: true, modes: [
    { key: 'atmos', name: 'Dolby Atmos', command: 'DOLBY ATMOS', match: '^DOLBY ATMOS' },
    { key: 'auro3d', name: 'Auro-3D', command: 'AURO3D', match: '^AURO-?3D' },
    { key: 'auro2d', name: 'Auro-2D Surround', command: 'AURO2DSURR', match: '^AURO-?2D' },
  ] },
];

// Sound modes the receiver reported that are not in any group yet can be added by the user
// (settings screen). They go into one extra group, "<prefix> OTHER", each with a fixed slot.
function modeIsCovered(mode, groups) {
  if (mode === AZS) return true;
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const list = [];
  for (const t of TEMPLATES) for (const m of t.modes) list.push(m);
  for (const g of Array.isArray(groups) ? groups : []) {
    if (g && Array.isArray(g.modes)) for (const m of g.modes) if (m && typeof m === 'object') list.push(m);
  }
  return list.some((m) => {
    try {
      if (m.match) return new RegExp(m.match).test(mode);
      if (m.command) return new RegExp('^' + esc(String(m.command)) + '$').test(mode);
    } catch (e) { /* bad regex in a hand-written group */ }
    return false;
  });
}

function buildExtraGroup(extra, prefix, takenNames, log) {
  const modes = [];
  const slots = new Set();
  for (const m of Array.isArray(extra) ? extra : []) {
    if (!m || typeof m !== 'object' || typeof m.command !== 'string' || !m.command.trim()) continue;
    const slot = Number.isInteger(m.slot) && m.slot >= 0 && !slots.has(m.slot) ? m.slot : null;
    if (slot === null) continue;
    slots.add(slot);
    modes.push({ name: (typeof m.name === 'string' && m.name.trim()) || m.command, command: m.command, slot });
  }
  if (!modes.length) return null;
  const pre = prefix === undefined ? 'DENON' : String(prefix);
  const name = (pre ? pre + ' ' : '') + 'OTHER';
  if (takenNames.has(name)) { log.info('Group "' + name + '" skipped - you already have a group with that name.'); return null; }
  return { name, namePrefix: pre, template: true, modes };
}

// Your own groups that are the same as a ready-made group (same name, same modes in the same
// places) can be replaced by it without changing the HomeKit tile or its automations: the tile
// is named after the group and every switch keeps its place (slot). Anything that differs stays yours.
function planMigration(groups, templates) {
  const tc = Object.assign({}, templates && typeof templates === 'object' ? templates : {});
  const migrate = [];
  const keep = [];
  const rest = [];
  let prefix;
  const same = (a, b) => (a.command || '') === (b.command || '') && (a.match || '') === (b.match || '') && !!a.stateless === !!b.stateless;
  const list = Array.isArray(groups) ? groups : [];
  const plans = [];
  for (const g of list) {
    const gname = g && typeof g.name === 'string' ? g.name : '(no name)';
    const t = g && TEMPLATES.find((x) => x.name === g.name);
    let reason = null;
    if (!t) reason = 'there is no ready-made group with this name';
    else {
      const modes = Array.isArray(g.modes) ? g.modes : [];
      if (modes.length > t.modes.length) reason = 'it has more modes than the ready-made group';
      else if (modes.some((m, i) => !m || !same(m, t.modes[i]))) reason = 'its modes or their order differ from the ready-made group';
      else if (g.allZoneStereo && modes.length !== t.modes.length) reason = 'All Zone Stereo would change place';
      else if (prefix !== undefined && (g.namePrefix || '') !== prefix) reason = 'its name prefix differs from the other groups';
    }
    if (reason) { keep.push({ name: gname, reason }); rest.push(g); continue; }
    if (prefix === undefined) prefix = g.namePrefix || '';
    plans.push({ g, t });
  }
  for (const t of TEMPLATES) {
    const pl = plans.find((x) => x.t === t);
    const cur = Object.assign({}, tc[t.key] && typeof tc[t.key] === 'object' ? tc[t.key] : {});
    if (!pl) { cur.enabled = false; tc[t.key] = cur; continue; }
    migrate.push(t.name);
    cur.enabled = true;
    const modes = pl.g.modes || [];
    t.modes.forEach((tm, i) => {
      const c = Object.assign({}, cur[tm.key] && typeof cur[tm.key] === 'object' ? cur[tm.key] : {});
      if (i < modes.length) {
        c.enabled = true;
        if (modes[i].name && modes[i].name !== tm.name) c.name = modes[i].name; else delete c.name;
        if (modes[i].volume !== undefined && modes[i].volume !== null && modes[i].volume !== '') c.volume = modes[i].volume;
      } else c.enabled = false;
      cur[tm.key] = c;
    });
    cur.azs = Object.assign({}, cur.azs, { enabled: !!pl.g.allZoneStereo });
    tc[t.key] = cur;
  }
  if (migrate.length) { tc.enabled = true; tc.prefix = prefix || ''; }
  return { migrate, keep, groups: rest, templates: tc };
}

// Turns the "templates" settings into group configs. Skips a template whose
// name is already used by one of your own groups (same HomeKit accessory).
function buildTemplateGroups(tc, takenNames, log) {
  const prefix = tc.prefix === undefined ? 'DENON' : String(tc.prefix);
  const out = [];
  for (const t of TEMPLATES) {
    const g = tc[t.key] || {};
    if (t.defaultOff ? g.enabled !== true : g.enabled === false) continue;
    const name = (g.name && String(g.name).trim()) || t.name;
    if (takenNames.has(name)) {
      log.info('Ready-made group "' + name + '" skipped - you already have a group with that name.');
      continue;
    }
    const modes = [];
    t.modes.forEach((m, slot) => {
      const c = g[m.key] || {};
      if (c.enabled === false) return;
      const over = {};
      if (typeof c.command === 'string' && c.command.trim()) over.command = c.command.trim();
      if (typeof c.match === 'string' && c.match.trim()) over.match = c.match.trim();
      if (typeof c.stateless === 'boolean') over.stateless = c.stateless;
      modes.push(Object.assign({}, m, over, { slot, name: (c.name && String(c.name).trim()) || m.name, volume: c.volume }));
    });
    const a = g.azs || {};
    const cfg = { name, namePrefix: prefix, template: true, modes };
    if (a.enabled !== false) {
      cfg.azsSlot = t.modes.length;
      cfg.azsName = (a.name && String(a.name).trim()) || 'All Zone Stereo';
    }
    out.push(cfg);
  }
  return out;
}

// One receiver is the normal case. Extra receivers ("receivers" list) each get their own set of tiles,
// named after the receiver, so nothing of the first receiver changes.
function slug(n) { return String(n).toLowerCase().replace(/[^a-z0-9\u0590-\u05ff]+/g, '-').replace(/^-+|-+$/g, '') || 'receiver'; }
function extraConfig(r) {
  const n = String(r.name).trim();
  const tc = { enabled: r.groups !== false, prefix: n };
  for (const t of TEMPLATES) tc[t.key] = { name: n + ' ' + t.name.replace(/^DENON /, '') };
  return {
    host: String(r.host).trim(),
    port: r.port,
    pollInterval: r.pollInterval,
    scanInputs: r.scanInputs,
    scanStations: r.scanStations,
    templates: tc,
    groups: [],
    volume: { enabled: r.volume !== false, name: n + ' Volume', limit: r.volumeLimit },
    amp: { enabled: r.amp !== false, ampName: n, switchGroupName: n + ' Inputs', stationsGroupName: n + ' Stations' },
  };
}
function prefixLog(log, name) {
  const p = '[' + name + '] ';
  const w = {};
  for (const k of ['info', 'warn', 'error', 'debug']) w[k] = (m, ...a) => log[k](p + m, ...a);
  return w;
}

class DenonSoundMode {
  constructor(log, config, api) {
    this.log = log;
    this.api = api;
    this.cached = new Map();
    this.units = [new ReceiverUnit(this, log, config, api, {})];
    const seen = new Set(['denon']);
    (Array.isArray(config.receivers) ? config.receivers : []).forEach((r, i) => {
      if (!r || typeof r !== 'object' || r.enabled === false) return;
      const name = typeof r.name === 'string' ? r.name.trim() : '';
      if (!name || !String(r.host || '').trim()) { log.warn('Extra receiver #' + (i + 1) + ' needs a name and an IP address - skipped.'); return; }
      if (seen.has(name.toLowerCase())) { log.warn('Extra receiver "' + name + '": the name is already used by another receiver - skipped.'); return; }
      seen.add(name.toLowerCase());
      try {
        this.units.push(new ReceiverUnit(this, prefixLog(log, name), extraConfig(r), api, { cacheName: 'denon-soundmode-scan-' + slug(name) + '.json' }));
      } catch (e) { log.warn('Extra receiver "' + name + '" could not be set up (' + e.message + ') - skipped.'); }
    });
    api.on('didFinishLaunching', () => this.start());
  }

  configureAccessory(accessory) {
    this.cached.set(accessory.UUID, accessory);
  }

  async start() {
    await Promise.all(this.units.map(async (u) => {
      try { await u.start(); } catch (e) { u.log.error('Could not start: ' + e.message); u.skippedAny = true; }
    }));
    const keep = new Set();
    let skippedAny = false;
    for (const u of this.units) {
      if (u.keep) u.keep.forEach((k) => keep.add(k)); else skippedAny = true;
      if (u.skippedAny) skippedAny = true;
    }
    const stale = [];
    for (const [uuid, accessory] of this.cached) {
      if (!keep.has(uuid)) stale.push(accessory);
    }
    if (stale.length && skippedAny) {
      this.log.warn('Nothing was removed from Home because a group or receiver was skipped. Fix it in the settings and restart.');
    } else if (stale.length) {
      this.log.info('Removing ' + stale.length + ' stale accessory(ies): ' + stale.map((a) => a.displayName).join(', '));
      this.api.unregisterPlatformAccessories(PLUGIN, PLATFORM, stale);
    }
  }
}

module.exports = (api) => {
  api.registerPlatform(PLUGIN, PLATFORM, DenonSoundMode);
};
module.exports.TEMPLATES = TEMPLATES;
module.exports.INPUTS = INPUTS;
module.exports.buildTemplateGroups = buildTemplateGroups;
module.exports.discoverReceivers = discoverReceivers;
module.exports.scanReceiver = scanReceiver;
module.exports.modeIsCovered = modeIsCovered;
module.exports.buildExtraGroup = buildExtraGroup;
module.exports.planMigration = planMigration;
module.exports.testReceiver = testReceiver;
module.exports.receiverInfo = receiverInfo;
module.exports.extraConfig = extraConfig;

class Denon {
  static parseVol(digits) {
    if (digits.length === 3) {
      const whole = parseInt(digits.slice(0, 2), 10);
      const frac = digits.slice(2) === '5' ? 0.5 : 0;
      return whole + frac;
    }
    return parseInt(digits, 10);
  }
  constructor(log, host, port, pollSec, callbacks) {
    this.log = log; this.host = host;
    // a bad number in the settings must never stop Homebridge
    const p = Number(port);
    if (Number.isInteger(p) && p >= 1 && p <= 65535) this.port = p;
    else { this.port = 23; if (port !== undefined && port !== null && port !== '') log.warn('Telnet port "' + port + '" is not valid (1-65535); using 23.'); }
    const ps = Number(pollSec);
    this.pollSec = (Number.isFinite(ps) && ps >= 1 && ps <= 3600) ? ps : 5;
    this.onMode = callbacks.onMode;
    this.onPower = callbacks.onPower;
    this.onVolume = callbacks.onVolume;
    this.onMute = callbacks.onMute;
    this.onInput = callbacks.onInput;
    this.onTone = callbacks.onTone || (() => {});
    this.onSleep = callbacks.onSleep || (() => {});
    this.extraPolls = [];
    this.sock = null; this.buf = '';
    this.current = ''; this.power = null; this.volume = null; this.maxVolume = 98;
    this.muted = null; this.input = null;
    this.online = false; this.offlineWarned = false;
  }
  start() {
    this.connect();
    setInterval(() => {
      this.send('MS?');
      setTimeout(() => this.send('PW?'), 300);
      setTimeout(() => this.send('MV?'), 600);
      setTimeout(() => this.send('MU?'), 900);
      setTimeout(() => this.send('SI?'), 1200);
      this.extraPolls.forEach((c, i) => setTimeout(() => this.send(c), 1500 + i * 300));
    }, this.pollSec * 1000);
  }
  connect() {
    if (!this.host) { setTimeout(() => this.connect(), 5000); return; }
    let s;
    try {
      s = net.connect(this.port, this.host);
    } catch (e) {
      this.log.error('Cannot connect to the receiver (' + e.message + '). Check the IP and port in the settings.');
      setTimeout(() => this.connect(), 30000);
      return;
    }
    this.sock = s;
    this.buf = '';
    s.setKeepAlive(true, 10000);
    s.on('connect', () => {
      this.online = true;
      if (this.offlineWarned) { this.offlineWarned = false; this.log.info('The receiver is reachable again.'); }
      this.log.info('Connected to receiver');
      setTimeout(() => {
        this.send('MS?'); this.send('PW?'); this.send('MV?'); this.send('MU?'); this.send('SI?');
        this.extraPolls.forEach((c, i) => setTimeout(() => this.send(c), 300 + i * 300));
      }, 500);
    });
    s.on('data', (d) => {
      this.buf += d.toString('latin1');
      const parts = this.buf.split(/[\r\n]+/);
      this.buf = parts.pop();
      if (this.buf.length > 65536) this.buf = '';
      for (const p of parts) this.handleLine(p);
    });
    s.on('error', (e) => this.log.debug('Telnet error: ' + e.message));
    s.on('close', () => {
      if (this.sock === s) { this.sock = null; this.online = false; }
      if (!this.offlineWarned) {
        this.offlineWarned = true;
        this.log.warn('The receiver cannot be reached - Home shows "No Response" until it is back. Check that it is on the network and the IP is right.');
      }
      setTimeout(() => this.connect(), 5000);
    });
  }
  handleLine(p) {
    if (p.startsWith('MS') && !p.startsWith('MSQUICK')) {
      this.current = p.slice(2).trim();
      this.onMode(this.current);
    } else if (p.startsWith('PWON') || p.startsWith('PWSTANDBY')) {
      const power = p.startsWith('PWON');
      if (power !== this.power) { this.power = power; this.onPower(power); }
    } else if (p.startsWith('MVMAX')) {
      const m = p.match(/^MVMAX\s*(\d{2,3})/);
      if (m) this.maxVolume = Denon.parseVol(m[1]);
    } else if (p.startsWith('MV')) {
      const m = p.match(/^MV(\d{2,3})$/);
      if (m) {
        const v = Denon.parseVol(m[1]);
        if (v !== this.volume) { this.volume = v; this.onVolume(v, this.maxVolume); }
      }
    } else if (p.startsWith('MUON') || p.startsWith('MUOFF')) {
      const muted = p.startsWith('MUON');
      if (muted !== this.muted) { this.muted = muted; this.onMute(muted); }
    } else if (/^PS(BAS|TRE|SWL)\s/.test(p)) {
      const m = p.match(/^PS(BAS|TRE|SWL)\s+(\d{2,3})/);
      if (m) this.onTone(m[1], parseInt(m[2], 10));
    } else if (p.startsWith('SLP')) {
      const m = p.match(/^SLP(\d{1,3})$/);
      if (m) this.onSleep(parseInt(m[1], 10)); else if (p === 'SLPOFF') this.onSleep(null);
    } else if (p.startsWith('SI')) {
      const input = p.slice(2).trim();
      if (input && input !== this.input) { this.input = input; this.onInput(input); }
    }
  }
  send(cmd) {
    if (this.sock && this.sock.writable) this.sock.write(cmd + '\r');
  }
  poll(delays) {
    for (const t of delays) setTimeout(() => this.send('MS?'), t);
  }
  setMode(cmd) {
    if (this.current === AZS) {
      this.send('MNZST OFF');
      setTimeout(() => this.send('MS' + cmd), 1000);
      this.poll([2500, 5000]);
    } else {
      this.send('MS' + cmd);
      this.poll([1500, 4000]);
    }
  }
  setAllZone(on) {
    this.send(on ? 'MNZST ON' : 'MNZST OFF');
    this.poll([1500, 4000]);
  }
  setPower(on) {
    this.send(on ? 'PWON' : 'PWSTANDBY');
    setTimeout(() => this.send('PW?'), 1500);
  }
  setVolume(raw) {
    const clamped = Math.max(0, Math.min(Math.round(raw), this.maxVolume));
    this.send('MV' + String(clamped).padStart(2, '0'));
    setTimeout(() => this.send('MV?'), 1000);
  }
  setMute(on) {
    this.send(on ? 'MUON' : 'MUOFF');
    setTimeout(() => this.send('MU?'), 1000);
  }
  setInput(code) {
    this.send('SI' + code);
    setTimeout(() => this.send('SI?'), 1000);
  }
}

class ModeGroup {
  constructor(platform, cfg) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.name = cfg.name;
    this.namePrefix = cfg.namePrefix || '';
    this.Characteristic = Characteristic;
    this.pending = [];
    this.timer = null;

    const id = platform.api.hap.uuid.generate(PLUGIN + '-group-' + cfg.name);
    const { accessory } = platform.getOrCreateAccessory(cfg.name, id);
    this.accessory = accessory;

    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon')
      .setCharacteristic(Characteristic.Model, 'Sound modes')
      .setCharacteristic(Characteristic.SerialNumber, 'denon-soundmode-' + cfg.name);

    const modes = cfg.modes || [];
    this.items = modes.map((m, i) => this.makeItem(m, m.slot !== undefined ? m.slot : i, 'mode'));
    if (cfg.azsSlot !== undefined) {
      this.items.push(this.makeItem({ name: cfg.azsName || 'All Zone Stereo' }, cfg.azsSlot, 'azs'));
    } else if (cfg.allZoneStereo) {
      this.items.push(this.makeItem({ name: 'All Zone Stereo' }, modes.length, 'azs'));
    }
    if (cfg.template || !cfg.skippedModes) {
      // drop switches of modes that were turned off or removed from the group
      const used = new Set(this.items.map((it) => it.subtype));
      for (const old of accessory.services.filter((x) => x.UUID === Service.Switch.UUID && /^sw\d+$/.test(x.subtype || '') && !used.has(x.subtype))) {
        accessory.removeService(old);
      }
    }
  }
  makeItem(m, i, kind) {
    const { Service, Characteristic } = this.platform.api.hap;
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let match = null;
    try {
      if (kind === 'azs') match = new RegExp('^' + esc(AZS) + '$');
      else if (m.match) match = new RegExp(m.match);
      else if (m.command) match = new RegExp('^' + esc(m.command) + '$');
    } catch (e) {
      this.platform.log.warn('Bad status regex for "' + m.name + '": ' + e.message);
    }
    const subtype = 'sw' + i;
    let sw = this.accessory.getServiceById(Service.Switch, subtype);
    if (!sw) sw = this.accessory.addService(Service.Switch, m.name, subtype);
    const shown = this.namePrefix ? this.namePrefix + ' ' + m.name : m.name;
    sw.setCharacteristic(Characteristic.Name, shown);
    sw.addOptionalCharacteristic(Characteristic.ConfiguredName);
    sw.setCharacteristic(Characteristic.ConfiguredName, shown);
    const vol = (m.volume === undefined || m.volume === null || m.volume === '') ? NaN : Number(m.volume);
    const volume = Number.isFinite(vol) && vol >= 0 ? Math.min(vol, 98) : undefined;
    const item = { cfg: m, kind, subtype, command: m.command, stateless: !!m.stateless, match, sw, volume };
    sw.getCharacteristic(Characteristic.On)
      .onGet(() => { this.platform.checkOnline(); return this.isOn(item); })
      .onSet((v) => { this.platform.checkOnline(); this.set(item, v); });
    return item;
  }
  isOn(item) {
    if (this.platform.power === false) return false;
    return !item.stateless && !!item.match && item.match.test(this.platform.mode);
  }
  refresh() {
    for (const it of this.items) {
      it.sw.updateCharacteristic(this.Characteristic.On, this.isOn(it));
    }
  }
  set(item, v) {
    if (!v) {
      if (item.kind === 'azs' && this.platform.mode === AZS) {
        this.platform.log.info('Setting All Zone Stereo: OFF');
        this.platform.denon.setAllZone(false);
        return;
      }
      setTimeout(() => this.refresh(), 500);
      return;
    }
    this.pending.push(item);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 400);
  }
  flush() {
    const p = this.pending;
    this.pending = [];
    this.timer = null;
    if (p.length !== 1) {
      this.platform.log.warn('Ignored group toggle (' + p.length + ' switches at once)');
      setTimeout(() => this.refresh(), 300);
      return;
    }
    const it = p[0];
    if (it.kind === 'azs') {
      this.platform.log.info('Setting All Zone Stereo: ON');
      this.platform.denon.setAllZone(true);
    } else if (it.command) {
      this.platform.log.info('Setting sound mode: ' + it.command);
      this.platform.denon.setMode(it.command);
    } else {
      this.platform.log.warn('"' + it.cfg.name + '" has no command (status only)');
      setTimeout(() => this.refresh(), 300);
      return;
    }
    if (it.volume !== undefined && it.kind !== 'azs') setTimeout(() => this.platform.applyModeVolume(it), 700);
    setTimeout(() => this.refresh(), it.stateless ? 1000 : 5000);
  }
}

class VolumeAccessory {
  constructor(platform, cfg) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.Characteristic = Characteristic;
    this.name = (cfg && cfg.name) || 'Denon Volume';
    // volume as a lamp has no natural ceiling ("all lights to 100%" would be full volume), so there is always a cap
    const lim = Math.round(Number(cfg && cfg.limit));
    this.limit = (Number.isFinite(lim) && lim >= 1) ? Math.min(lim, 98) : DEFAULT_VOLUME_LIMIT;

    const id = platform.api.hap.uuid.generate(PLUGIN + '-volume-' + this.name);
    const { accessory } = platform.getOrCreateAccessory(this.name, id);
    this.accessory = accessory;

    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon')
      .setCharacteristic(Characteristic.Model, 'Volume')
      .setCharacteristic(Characteristic.SerialNumber, 'denon-volume');

    this.bulb = accessory.getService(Service.Lightbulb) || accessory.addService(Service.Lightbulb, this.name);
    this.bulb.getCharacteristic(Characteristic.On)
      .onGet(() => { this.platform.checkOnline(); return this.isOn(); })
      .onSet((v) => {
        this.platform.checkOnline();
        if (this.platform.power !== true) {
          this.platform.log.debug('Ignoring mute toggle: amp is off.');
          setTimeout(() => this.refresh(), 300);
          return;
        }
        this.platform.log.info('Setting mute: ' + (v ? 'OFF (unmuted)' : 'ON (muted)'));
        this.platform.denon.setMute(!v);
      });
    this.bulb.getCharacteristic(Characteristic.Brightness)
      .onGet(() => { this.platform.checkOnline(); return this.percent(); })
      .onSet((v) => {
        this.platform.checkOnline();
        if (this.platform.power !== true) {
          this.platform.log.debug('Ignoring volume change: amp is off.');
          setTimeout(() => this.refresh(), 300);
          return;
        }
        const max = this.effectiveMax();
        const raw = Math.min(Math.round(v), max);
        this.platform.log.info('Setting volume: ' + raw + ' (limit ' + max + ')');
        this.platform.denon.setVolume(raw);
      });
  }
  effectiveMax() {
    const real = this.platform.volumeMax || 98;
    return Math.min(this.limit, real);
  }
  percent() {
    const v = this.platform.volume;
    if (v == null) return 0;
    return Math.max(0, Math.min(100, Math.round(v)));
  }
  isOn() {
    if (this.platform.power === false) return false;
    return !this.platform.muted;
  }
  refresh() {
    this.bulb.updateCharacteristic(this.Characteristic.On, this.isOn());
    this.bulb.updateCharacteristic(this.Characteristic.Brightness, this.percent());
  }
}

class TelevisionAccessory {
  constructor(platform, cfg) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.Characteristic = Characteristic;
    this.name = (cfg && cfg.ampName) || 'Denon Amp';

    const id = platform.api.hap.uuid.generate(PLUGIN + '-amp-' + this.name);
    const accessory = new platform.api.platformAccessory(
      this.name,
      id,
      platform.api.hap.Categories.AUDIO_RECEIVER
    );
    this.accessory = accessory;

    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon')
      .setCharacteristic(Characteristic.Model, 'AVR-X2400H')
      .setCharacteristic(Characteristic.SerialNumber, 'denon-amp');

    this.tv = accessory.getService(Service.Television) || accessory.addService(Service.Television, this.name);
    this.tv.setCharacteristic(Characteristic.ConfiguredName, this.name);
    this.tv.setCharacteristic(
      Characteristic.SleepDiscoveryMode,
      Characteristic.SleepDiscoveryMode.ALWAYS_DISCOVERABLE
    );
    this.tv.getCharacteristic(Characteristic.Active)
      .onGet(() => { this.platform.checkOnline(); return this.platform.power ? 1 : 0; })
      .onSet((v) => {
        this.platform.checkOnline();
        this.platform.log.info('Setting power: ' + (v ? 'ON' : 'STANDBY'));
        this.platform.denon.setPower(!!v);
      });
    this.tv.getCharacteristic(Characteristic.ActiveIdentifier)
      .onGet(() => { this.platform.checkOnline(); return this.currentIdentifier(); })
      .onSet((id2) => {
        this.platform.checkOnline();
        const input = platform.inputs[id2 - 1];
        if (input) {
          this.platform.log.info('Setting input: ' + input.name);
          this.platform.denon.setInput(input.code);
        }
      });

    // remote buttons of the Home remote (arrows, OK, back, menu): only when switched on
    if (cfg && cfg.remote === true) {
      const KEYS = {};
      const RK = Characteristic.RemoteKey;
      KEYS[RK.ARROW_UP] = 'MNCUP'; KEYS[RK.ARROW_DOWN] = 'MNCDN'; KEYS[RK.ARROW_LEFT] = 'MNCLT'; KEYS[RK.ARROW_RIGHT] = 'MNCRT';
      KEYS[RK.SELECT] = 'MNENT'; KEYS[RK.BACK] = 'MNRTN'; KEYS[RK.EXIT] = 'MNMEN OFF'; KEYS[RK.INFORMATION] = 'MNMEN ON';
      this.tv.getCharacteristic(RK).onSet((k) => {
        this.platform.checkOnline();
        const c = KEYS[k];
        if (c) { this.platform.log.debug('Remote key ' + k + ' -> ' + c); this.platform.denon.send(c); }
      });
    }

    const hiddenIn = platform.hiddenInputs;
    this.inputs = platform.inputs.map((inp, i) => {
      if (hiddenIn.has(inp.code)) return null;
      const subtype = 'ampinput' + i;
      let src = accessory.getServiceById(Service.InputSource, subtype);
      if (!src) src = accessory.addService(Service.InputSource, inp.name, subtype);
      src.setCharacteristic(Characteristic.Identifier, i + 1)
        .setCharacteristic(Characteristic.ConfiguredName, inp.name)
        .setCharacteristic(Characteristic.IsConfigured, Characteristic.IsConfigured.CONFIGURED)
        .setCharacteristic(Characteristic.InputSourceType, Characteristic.InputSourceType.HDMI)
        .setCharacteristic(
          Characteristic.CurrentVisibilityState,
          Characteristic.CurrentVisibilityState.SHOWN
        );
      this.tv.addLinkedService(src);
      return src;
    }).filter(Boolean);
  }
  currentIdentifier() {
    const code = this.platform.input;
    const idx = this.platform.inputs.findIndex((i) => i.code === code);
    return idx >= 0 ? idx + 1 : 0;
  }
  refresh() {
    this.tv.updateCharacteristic(this.Characteristic.Active, this.platform.power ? 1 : 0);
    this.tv.updateCharacteristic(this.Characteristic.ActiveIdentifier, this.currentIdentifier());
  }
}

// Bass, treble and subwoofer level as lamps (50% = flat). Off unless you switch it on.
const TONES = [
  { key: 'BAS', id: 'bass', label: 'Bass', min: 40, max: 60, cmd: 'PSBAS', tone: true },
  { key: 'TRE', id: 'treble', label: 'Treble', min: 40, max: 60, cmd: 'PSTRE', tone: true },
  { key: 'SWL', id: 'sub', label: 'Subwoofer', min: 38, max: 62, cmd: 'PSSWL', tone: false },
];
class ToneAccessory {
  constructor(platform, cfg) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.Characteristic = Characteristic;
    this.name = (cfg && cfg.name) || 'Denon Tone';
    this.values = {};
    const id = platform.api.hap.uuid.generate(PLUGIN + '-tone-' + this.name);
    const { accessory } = platform.getOrCreateAccessory(this.name, id);
    this.accessory = accessory;
    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon').setCharacteristic(Characteristic.Model, 'Tone').setCharacteristic(Characteristic.SerialNumber, 'denon-tone');
    this.items = [];
    for (const t of TONES) {
      if (cfg && cfg[t.id] === false) continue;
      const label = this.name + ' ' + t.label;
      const sv = accessory.getServiceById(Service.Lightbulb, t.id) || accessory.addService(Service.Lightbulb, label, t.id);
      sv.setCharacteristic(Characteristic.Name, label);
      sv.addOptionalCharacteristic(Characteristic.ConfiguredName);
      sv.setCharacteristic(Characteristic.ConfiguredName, label);
      const item = { t, sv };
      sv.getCharacteristic(Characteristic.On)
        .onGet(() => { platform.checkOnline(); return platform.power === true; })
        .onSet(() => setTimeout(() => this.refresh(), 300));
      sv.getCharacteristic(Characteristic.Brightness)
        .onGet(() => { platform.checkOnline(); return this.percent(item); })
        .onSet((v) => {
          platform.checkOnline();
          if (platform.power !== true) { setTimeout(() => this.refresh(), 300); return; }
          const raw = t.min + Math.round((Math.max(0, Math.min(100, v)) / 100) * (t.max - t.min));
          platform.log.info('Setting ' + t.label + ': ' + raw + ' (50 = flat)');
          if (t.tone) platform.denon.send('PSTONE CTRL ON');
          platform.denon.send(t.cmd + ' ' + raw);
          this.values[t.key] = raw;
          setTimeout(() => this.refresh(), 800);
        });
      this.items.push(item);
    }
    for (const sv of accessory.services.filter((x) => x.subtype && TONES.some((t) => t.id === x.subtype) && !this.items.some((i) => i.sv === x))) accessory.removeService(sv);
  }
  percent(item) {
    const v = this.values[item.t.key];
    if (v == null) return 50;
    return Math.max(0, Math.min(100, Math.round(((v - item.t.min) / (item.t.max - item.t.min)) * 100)));
  }
  set(key, v) { this.values[key] = v; this.refresh(); }
  refresh() {
    for (const it of this.items) {
      it.sv.updateCharacteristic(this.Characteristic.On, this.platform.power === true);
      it.sv.updateCharacteristic(this.Characteristic.Brightness, this.percent(it));
    }
  }
}

// Sleep timer: one switch per time (default 30, 60, 90 minutes). Off unless you switch it on.
class SleepGroup {
  constructor(platform, cfg) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.Characteristic = Characteristic;
    this.name = (cfg && cfg.name) || 'Denon Sleep';
    this.lastSet = null;
    const id = platform.api.hap.uuid.generate(PLUGIN + '-sleep-' + this.name);
    const { accessory } = platform.getOrCreateAccessory(this.name, id);
    this.accessory = accessory;
    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon').setCharacteristic(Characteristic.Model, 'Sleep timer').setCharacteristic(Characteristic.SerialNumber, 'denon-sleep');
    let mins = (Array.isArray(cfg && cfg.minutes) ? cfg.minutes : [30, 60, 90]).map((m) => Math.round(Number(m))).filter((m) => m >= 1 && m <= 120);
    if (!mins.length) mins = [30, 60, 90];
    mins = Array.from(new Set(mins)).slice(0, 8);
    this.items = mins.map((m) => {
      const label = m + ' min';
      const sv = accessory.getServiceById(Service.Switch, 'sleep' + m) || accessory.addService(Service.Switch, label, 'sleep' + m);
      sv.setCharacteristic(Characteristic.Name, label);
      sv.addOptionalCharacteristic(Characteristic.ConfiguredName);
      sv.setCharacteristic(Characteristic.ConfiguredName, label);
      const item = { m, sv };
      sv.getCharacteristic(Characteristic.On)
        .onGet(() => { platform.checkOnline(); return this.lastSet === m; })
        .onSet((v) => {
          platform.checkOnline();
          if (v) {
            platform.log.info('Sleep timer: ' + m + ' minutes');
            platform.denon.send('SLP' + String(m).padStart(3, '0'));
            this.lastSet = m;
          } else {
            platform.log.info('Sleep timer: off');
            platform.denon.send('SLPOFF');
            this.lastSet = null;
          }
          setTimeout(() => this.refresh(), 300);
        });
      return item;
    });
    for (const sv of accessory.services.filter((x) => x.subtype && /^sleep\d+$/.test(x.subtype) && !this.items.some((i) => i.sv === x))) accessory.removeService(sv);
  }
  report(v) { if (v === null) this.lastSet = null; this.refresh(); }
  refresh() { for (const it of this.items) it.sv.updateCharacteristic(this.Characteristic.On, this.lastSet === it.m); }
}

// HEOS playback: play/pause, next, previous and the current song. Off unless you switch it on.
// Home has no place to show a song title, so it is written to the log and (where Home refreshes it) used as the name of the "Now playing" switch.
class PlaybackGroup {
  constructor(platform, cfg) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.Characteristic = Characteristic;
    this.name = (cfg && cfg.name) || 'Denon Playback';
    this.pid = null;
    this.state = null;
    this.title = '';
    const id = platform.api.hap.uuid.generate(PLUGIN + '-playback-' + this.name);
    const { accessory } = platform.getOrCreateAccessory(this.name, id);
    this.accessory = accessory;
    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon').setCharacteristic(Characteristic.Model, 'HEOS playback').setCharacteristic(Characteristic.SerialNumber, 'denon-playback');
    const mk = (sub, label) => {
      const sv = accessory.getServiceById(Service.Switch, sub) || accessory.addService(Service.Switch, label, sub);
      sv.setCharacteristic(Characteristic.Name, label);
      sv.addOptionalCharacteristic(Characteristic.ConfiguredName);
      sv.setCharacteristic(Characteristic.ConfiguredName, label);
      return sv;
    };
    this.playSw = mk('play', 'Play / Pause');
    this.playSw.getCharacteristic(Characteristic.On)
      .onGet(() => { platform.checkOnline(); return this.state === 'play'; })
      .onSet(async (v) => {
        platform.checkOnline();
        await this.cmd('player/set_play_state?pid=' + this.pid + '&state=' + (v ? 'play' : 'pause'));
        this.state = v ? 'play' : 'pause';
        setTimeout(() => this.poll(), 1500);
      });
    const button = (sub, label, cmdName) => {
      const sv = mk(sub, label);
      sv.getCharacteristic(Characteristic.On)
        .onGet(() => false)
        .onSet(async (v) => {
          if (v) { platform.checkOnline(); await this.cmd('player/' + cmdName + '?pid=' + this.pid); setTimeout(() => this.poll(), 1500); }
          setTimeout(() => sv.updateCharacteristic(Characteristic.On, false), 500);
        });
      return sv;
    };
    this.nextSw = button('next', 'Next', 'play_next');
    this.prevSw = button('prev', 'Previous', 'play_previous');
    this.nowSw = mk('now', 'Now playing');
    this.nowSw.getCharacteristic(Characteristic.On)
      .onGet(() => this.state === 'play')
      .onSet(() => setTimeout(() => this.refresh(), 300));
  }
  async cmd(c) {
    if (this.pid == null) await this.findPid();
    if (this.pid == null) throw new this.platform.api.hap.HapStatusError(this.platform.api.hap.HAPStatus.SERVICE_COMMUNICATION_FAILURE);
    const full = c.replace('pid=null', 'pid=' + this.pid);
    try { return await heos(this.platform.host, full, 5000); } catch (e) { this.platform.log.warn('HEOS playback command failed: ' + e.message); throw new this.platform.api.hap.HapStatusError(this.platform.api.hap.HAPStatus.SERVICE_COMMUNICATION_FAILURE); }
  }
  async findPid() {
    try { const i = await receiverInfo(this.platform.host); if (i && i.pid != null) this.pid = i.pid; } catch (e) { this.platform.log.debug('HEOS player not found: ' + e.message); }
  }
  async poll() {
    if (!this.platform.host || this.platform.power !== true) return;
    try {
      if (this.pid == null) await this.findPid();
      if (this.pid == null) return;
      const st = await heos(this.platform.host, 'player/get_play_state?pid=' + this.pid, 4000);
      const m = String((st.heos && st.heos.message) || '').match(/state=(\w+)/);
      this.state = m ? m[1] : this.state;
      const np = await heos(this.platform.host, 'player/get_now_playing_media?pid=' + this.pid, 4000);
      const p = np.payload || {};
      const t = [p.song, p.artist].filter(Boolean).join(' - ');
      if (t !== this.title) {
        this.title = t;
        if (t) this.platform.log.info('Now playing: ' + t);
      }
      this.refresh();
    } catch (e) { this.platform.log.debug('HEOS poll: ' + e.message); }
  }
  refresh() {
    const C = this.Characteristic;
    this.playSw.updateCharacteristic(C.On, this.state === 'play');
    this.nowSw.updateCharacteristic(C.On, this.state === 'play');
    const label = this.title ? ('♪ ' + this.title).slice(0, 60) : 'Now playing';
    this.nowSw.updateCharacteristic(C.Name, label);
    this.nowSw.updateCharacteristic(C.ConfiguredName, label);
  }
}

class InputSwitchGroup {
  constructor(platform, cfg) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.Characteristic = Characteristic;
    this.name = (cfg && cfg.switchGroupName) || 'Denon Inputs';
    this.pending = [];
    this.timer = null;

    const id = platform.api.hap.uuid.generate(PLUGIN + '-inputs-' + this.name);
    const { accessory } = platform.getOrCreateAccessory(this.name, id);
    this.accessory = accessory;

    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon')
      .setCharacteristic(Characteristic.Model, 'Inputs')
      .setCharacteristic(Characteristic.SerialNumber, 'denon-inputs');

    const hiddenIn = platform.hiddenSwitchInputs;
    this.items = platform.inputs.map((inp, i) => {
      const subtype = 'inputsw' + i;
      if (hiddenIn.has(inp.code)) {
        const old = accessory.getServiceById(Service.Switch, subtype);
        if (old) accessory.removeService(old);
        return null;
      }
      let sw = accessory.getServiceById(Service.Switch, subtype);
      if (!sw) sw = accessory.addService(Service.Switch, inp.name, subtype);
      sw.setCharacteristic(Characteristic.Name, inp.name);
      sw.addOptionalCharacteristic(Characteristic.ConfiguredName);
      sw.setCharacteristic(Characteristic.ConfiguredName, inp.name);
      const item = { code: inp.code, sw };
      sw.getCharacteristic(Characteristic.On)
        .onGet(() => { this.platform.checkOnline(); return this.isOn(item); })
        .onSet((v) => { this.platform.checkOnline(); this.set(item, v); });
      return item;
    }).filter(Boolean);
  }
  isOn(item) {
    if (this.platform.power === false) return false;
    return this.platform.input === item.code;
  }
  refresh() {
    for (const it of this.items) {
      it.sw.updateCharacteristic(this.Characteristic.On, this.isOn(it));
    }
  }
  set(item, v) {
    if (!v) {
      setTimeout(() => this.refresh(), 500);
      return;
    }
    this.pending.push(item);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 400);
  }
  flush() {
    const p = this.pending;
    this.pending = [];
    this.timer = null;
    if (p.length !== 1) {
      this.platform.log.warn('Ignored group toggle (' + p.length + ' switches at once)');
      setTimeout(() => this.refresh(), 300);
      return;
    }
    const it = p[0];
    this.platform.log.info('Setting input: ' + it.code);
    this.platform.denon.setInput(it.code);
    setTimeout(() => this.refresh(), 2000);
  }
}

class StationGroup {
  constructor(platform, cfg, stations) {
    const { Service, Characteristic } = platform.api.hap;
    this.platform = platform;
    this.Characteristic = Characteristic;
    this.name = (cfg && cfg.stationsGroupName) || 'Denon Stations';

    const id = platform.api.hap.uuid.generate(PLUGIN + '-stations-' + this.name);
    const { accessory } = platform.getOrCreateAccessory(this.name, id);
    this.accessory = accessory;

    const info = accessory.getService(Service.AccessoryInformation) || accessory.addService(Service.AccessoryInformation);
    info.setCharacteristic(Characteristic.Manufacturer, 'Denon')
      .setCharacteristic(Characteristic.Model, 'HEOS favorites')
      .setCharacteristic(Characteristic.SerialNumber, 'denon-stations');

    for (const old of accessory.services.filter((x) => x.UUID === Service.Switch.UUID && /^stationsw\d+$/.test(x.subtype || '') && parseInt(x.subtype.slice(9), 10) >= stations.length)) {
      accessory.removeService(old);
    }
    const hiddenSt = platform.hiddenStations;
    this.items = stations.map((st, i) => {
      const subtype = 'stationsw' + i;
      if (hiddenSt.has(st.name)) {
        const old = accessory.getServiceById(Service.Switch, subtype);
        if (old) accessory.removeService(old);
        return null;
      }
      let sw = accessory.getServiceById(Service.Switch, subtype);
      if (!sw) sw = accessory.addService(Service.Switch, st.name, subtype);
      sw.setCharacteristic(Characteristic.Name, st.name);
      sw.addOptionalCharacteristic(Characteristic.ConfiguredName);
      sw.setCharacteristic(Characteristic.ConfiguredName, st.name);
      sw.getCharacteristic(Characteristic.On)
        .onGet(() => false)
        .onSet((v) => {
          if (v) this.platform.checkOnline();
          if (v) this.play(st);
          setTimeout(() => sw.updateCharacteristic(Characteristic.On, false), 1000);
        });
      return { st, sw };
    }).filter(Boolean);
  }
  async play(st) {
    const p = this.platform;
    try {
      if (p.power !== true) { p.denon.setPower(true); await sleep(4000); }
      const pl = await heos(p.host, 'player/get_players');
      const players = pl.payload || [];
      const me = players.find((x) => x.ip === p.host) || players[0];
      if (!me) throw new Error('no HEOS player found');
      p.log.info('Playing station: ' + st.name);
      await heos(p.host, 'browse/play_preset?pid=' + me.pid + '&preset=' + st.preset);
    } catch (e) {
      p.log.warn('Could not play "' + st.name + '": ' + e.message);
    }
  }
}

class ReceiverUnit {
  constructor(parent, log, config, api, opts) {
    this.parent = parent;
    this.cacheName = (opts && opts.cacheName) || 'denon-soundmode-scan.json';
    this.log = log;
    this.api = api;
    this.config = config;
    this.mode = '';
    this.power = null;
    this.volume = null;
    this.volumeMax = 98;
    this.muted = null;
    this.input = null;
    this.cached = parent.cached;
    this.inputs = INPUTS.slice();
    this.stations = [];
    this.host = config.host;
    // items switched off in the settings screen (they keep their place, so nothing else moves)
    this.hiddenInputs = new Set(Array.isArray(config.hiddenInputs) ? config.hiddenInputs : []);
    // inputs that get no switch of their own; until you set this list it follows the amp list, so older setups stay as they were
    this.hiddenSwitchInputs = Array.isArray(config.hiddenSwitchInputs) ? new Set(config.hiddenSwitchInputs) : this.hiddenInputs;
    this.hiddenStations = new Set(Array.isArray(config.hiddenStations) ? config.hiddenStations : []);

  }

  getOrCreateAccessory(name, uuid) {
    let accessory = this.cached.get(uuid);
    let isNew = false;
    if (!accessory) {
      accessory = new this.api.platformAccessory(name, uuid);
      isNew = true;
    } else {
      accessory.displayName = name;
    }
    return { accessory, isNew };
  }

  async start() {
    const config = this.config;
    let cache = {};
    let cachePath = null;
    try {
      cachePath = path.join(this.api.user.persistPath(), this.cacheName);
      this.cachePath = cachePath;
      cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    } catch (e) { /* no cache yet */ }
    this.seenModes = new Set(Array.isArray(cache.seenModes) ? cache.seenModes : []);

    try {
      let host = String(config.host || '').trim();
      if (!host) {
        this.log.info('No receiver IP set - searching the network for Denon receivers...');
        const list = await discoverReceivers(4000);
        if (list.length) {
          host = list[0];
          this.log.info('Found Denon receiver(s): ' + list.join(', ') + ' - using ' + host);
          if (list.length > 1) this.log.warn('More than one receiver found. Set "Receiver IP" to choose another one.');
        } else if (cache.host) {
          host = cache.host;
          this.log.warn('Search found nothing; using last known receiver ' + host);
        } else {
          this.log.warn('No Denon receiver found yet. The switches are created anyway and the search continues in the background. (You can also set the IP manually.)');
        }
      }
      this.host = host || null;
      if (host) cache.host = host;

      const extras = Array.isArray(cache.extraInputs) ? cache.extraInputs : [];
      if (host && config.scanInputs !== false) {
        try {
          const found = await fetchInputs(host, Number(config.port) || 23);
          let added = 0;
          for (const f of found) {
            if (!INPUTS.some((i) => i.code === f.code) && !extras.some((i) => i.code === f.code)) {
              extras.push(f);
              added++;
              this.log.info('New input found on the receiver: ' + f.name + ' (' + f.code + ')');
            }
          }
          this.log.info('Input scan: the receiver reports ' + found.length + ' input(s), ' + added + ' new.');
        } catch (e) {
          this.log.warn('Input scan failed (' + e.message + '); using the built-in input list.');
        }
      }
      cache.extraInputs = extras;
      this.inputs = INPUTS.concat(extras);

      if (host && config.scanStations !== false) {
        try {
          const st = await fetchStations(host);
          if (st.length) {
            cache.stations = st;
            this.log.info('Found ' + st.length + ' HEOS favorite stations.');
          } else {
            this.log.info('No HEOS favorites found (add stations to Favorites in the HEOS app and restart).');
          }
        } catch (e) {
          this.log.warn('Station scan failed (' + e.message + '); using the last known list.');
        }
        this.stations = Array.isArray(cache.stations) ? cache.stations : [];
      }
      try { if (cachePath) fs.writeFileSync(cachePath, JSON.stringify(cache)); } catch (e) { /* ignore */ }
    } catch (e) {
      this.log.error('Auto-discovery failed: ' + e.message);
    }
    this.setup();
  }

  // Home shows "No Response" instead of a stale state when the receiver is not reachable
  checkOnline() {
    if (this.denon && this.denon.online) return;
    const hap = this.api.hap;
    throw new hap.HapStatusError(hap.HAPStatus.SERVICE_COMMUNICATION_FAILURE);
  }

  // the volume a sound mode asks for when it is selected; never above the volume limit
  volumeCap() {
    const v = this.config.volume || {};
    const l = Number(v.limit);
    const lim = (Number.isFinite(l) && l >= 1) ? Math.min(l, 98) : DEFAULT_VOLUME_LIMIT;
    return Math.min(lim, this.volumeMax || 98);
  }
  applyModeVolume(it) {
    if (this.power !== true) { this.log.debug('Not setting the volume of "' + it.cfg.name + '": the amp is off.'); return; }
    const cap = this.volumeCap();
    const raw = Math.min(it.volume, cap);
    this.log.info('Setting volume for "' + it.cfg.name + '": ' + raw + (raw < it.volume ? ' (limit ' + cap + ')' : ''));
    this.denon.setVolume(raw);
  }

  // keeps every sound mode the receiver reports, so the settings screen can offer the ones that are in no group
  rememberMode(mode) {
    try {
      if (!mode || mode.length > 40 || mode === AZS || !this.cachePath) return;
      if (!this.seenModes) this.seenModes = new Set();
      if (this.seenModes.has(mode) || this.seenModes.size >= 80) return;
      this.seenModes.add(mode);
      let cache = {};
      try { cache = JSON.parse(fs.readFileSync(this.cachePath, 'utf8')); } catch (e) { /* none yet */ }
      const list = Array.isArray(cache.seenModes) ? cache.seenModes : [];
      if (!list.includes(mode)) list.push(mode);
      cache.seenModes = list.slice(0, 80);
      fs.writeFileSync(this.cachePath, JSON.stringify(cache));
    } catch (e) { this.log.debug('Could not save the sound mode list: ' + e.message); }
  }

  setup() {
    const config = this.config;
    const keep = new Set();
    const toRegister = [];

    const groupCfgs = (Array.isArray(config.groups) ? config.groups : []).slice();
    const tc = config.templates || {};
    const useTemplates = tc.enabled === true || (tc.enabled === undefined && !groupCfgs.length && config.useTemplates !== false);
    if (useTemplates) {
      const taken = new Set(groupCfgs.filter((g) => g && typeof g === 'object').map((g) => g.name));
      const tg = buildTemplateGroups(tc, taken, this.log);
      if (tg.length) this.log.info('Adding ready-made sound mode groups: ' + tg.map((g) => g.name).join(', '));
      groupCfgs.push(...tg);
    }
    const extraGroup = buildExtraGroup(config.extraModes, tc.prefix, new Set(groupCfgs.filter((g) => g && typeof g === 'object').map((g) => g.name)), this.log);
    if (extraGroup) {
      this.log.info('Adding the sound modes you chose from the receiver report: ' + extraGroup.modes.map((m) => m.name).join(', '));
      groupCfgs.push(extraGroup);
    }
    // a hand-edited config must never stop Homebridge: skip what is broken and say so
    const seen = new Set();
    let skippedAny = false;
    this.groups = [];
    groupCfgs.forEach((g, n) => {
      if (!g || typeof g !== 'object' || typeof g.name !== 'string' || !g.name.trim()) {
        this.log.warn('Group #' + (n + 1) + ' has no name - skipped. Give it a name in the settings.');
        skippedAny = true;
        return;
      }
      if (seen.has(g.name)) {
        this.log.warn('Group "' + g.name + '" appears more than once - the duplicate is skipped.');
        skippedAny = true;
        return;
      }
      seen.add(g.name);
      const modes = Array.isArray(g.modes) ? g.modes : [];
      // a skipped mode keeps its place, so the modes after it keep their switch (and the automations that use it)
      const good = [];
      modes.forEach((m, i) => {
        if (m && typeof m === 'object' && typeof m.name === 'string' && m.name.trim()) good.push(Object.assign({}, m, { slot: m.slot !== undefined ? m.slot : i }));
      });
      const skippedModes = good.length !== modes.length;
      if (skippedModes) this.log.warn('Group "' + g.name + '": ' + (modes.length - good.length) + ' mode(s) without a name were skipped.');
      try {
        const extra = { modes: good, skippedModes };
        if (skippedModes && g.azsSlot === undefined && g.allZoneStereo) extra.azsSlot = modes.length;
        this.groups.push(new ModeGroup(this, Object.assign({}, g, extra)));
      } catch (e) {
        this.log.warn('Group "' + g.name + '" could not be created (' + e.message + ') - skipped.');
        skippedAny = true;
      }
    });
    this.volumeAccessory = (config.volume && config.volume.enabled) ? new VolumeAccessory(this, config.volume) : null;
    this.televisionAccessory = (config.amp && config.amp.enabled) ? new TelevisionAccessory(this, config.amp) : null;
    this.inputSwitchGroup = (config.amp && config.amp.enabled) ? new InputSwitchGroup(this, config.amp) : null;
    this.toneAccessory = (config.tone && config.tone.enabled === true) ? new ToneAccessory(this, config.tone) : null;
    this.sleepGroup = (config.sleep && config.sleep.enabled === true) ? new SleepGroup(this, config.sleep) : null;
    this.playbackGroup = (config.playback && config.playback.enabled === true) ? new PlaybackGroup(this, config.playback) : null;
    this.stationGroup = this.stations.length ? new StationGroup(this, config.amp, this.stations) : null;
    if (this.televisionAccessory) {
      this.log.info('Publishing Denon Amp as a standalone (external) HomeKit accessory.');
      this.api.publishExternalAccessories(PLUGIN, [this.televisionAccessory.accessory]);
    }

    const all = [
      ...this.groups,
      this.volumeAccessory,
      this.inputSwitchGroup,
      this.toneAccessory,
      this.sleepGroup,
      this.playbackGroup,
      this.stationGroup,
    ].filter(Boolean);

    for (const w of all) {
      keep.add(w.accessory.UUID);
      if (!this.cached.has(w.accessory.UUID)) {
        toRegister.push(w.accessory);
        this.cached.set(w.accessory.UUID, w.accessory);
      }
    }
    if (toRegister.length) {
      this.api.registerPlatformAccessories(PLUGIN, PLATFORM, toRegister);
    }

    // the platform removes what no receiver keeps any more, once every receiver is set up
    this.keep = keep;
    this.skippedAny = skippedAny;

    this.denon = new Denon(this.log, this.host, config.port || 23, config.pollInterval || 5, {
      onMode: (mode) => {
        this.rememberMode(mode);
        if (mode !== this.mode) {
          this.mode = mode;
          this.log.info('Sound mode: ' + mode);
          this.groups.forEach((g) => g.refresh());
        }
      },
      onPower: (power) => {
        this.power = power;
        this.log.info('Power: ' + (power ? 'ON' : 'STANDBY'));
        this.groups.forEach((g) => g.refresh());
        if (this.volumeAccessory) this.volumeAccessory.refresh();
        if (this.televisionAccessory) this.televisionAccessory.refresh();
        if (this.inputSwitchGroup) this.inputSwitchGroup.refresh();
        if (this.toneAccessory) this.toneAccessory.refresh();
      },
      onVolume: (v, max) => {
        this.volume = v;
        this.volumeMax = max;
        if (this.volumeAccessory) this.volumeAccessory.refresh();
      },
      onMute: (muted) => {
        this.muted = muted;
        this.log.info('Mute: ' + (muted ? 'ON' : 'OFF'));
        if (this.volumeAccessory) this.volumeAccessory.refresh();
      },
      onInput: (input) => {
        this.input = input;
        this.log.info('Input: ' + input);
        if (this.televisionAccessory) this.televisionAccessory.refresh();
        if (this.inputSwitchGroup) this.inputSwitchGroup.refresh();
      },
      onTone: (key, v) => { if (this.toneAccessory) this.toneAccessory.set(key, v); },
      onSleep: (v) => { if (this.sleepGroup) this.sleepGroup.report(v); },
    });
    if (this.toneAccessory) this.denon.extraPolls.push(...this.toneAccessory.items.map((i) => i.t.cmd + ' ?'));
    if (this.sleepGroup) this.denon.extraPolls.push('SLP?');
    if (this.playbackGroup) {
      setInterval(() => this.playbackGroup.poll(), 15000);
      setTimeout(() => this.playbackGroup.poll(), 6000);
    }
    this.detectModel();
    this.denon.start();
    if (!this.host) this.searchInBackground();
  }

  // asks HEOS which model this is (Denon and Marantz HEOS models answer); only for the log and the settings screen
  async detectModel() {
    this.log.info('Developed and tested on a Denon AVR-X2400H; other models should work for the shared commands but are untested.');
    if (!this.host) return;
    try {
      const info = await receiverInfo(this.host);
      if (info && info.model) {
        this.model = info.model;
        this.log.info('Receiver: ' + info.model + (info.version ? ' (firmware ' + info.version + ')' : '') + (info.name ? ', HEOS name "' + info.name + '"' : ''));
      }
    } catch (e) { this.log.debug('Model lookup skipped: ' + e.message); }
  }

  // no receiver yet: keep looking without blocking anything
  async searchInBackground() {
    for (;;) {
      await sleep(30000);
      try {
        const list = await discoverReceivers(4000);
        if (list.length) {
          this.host = list[0];
          this.denon.host = this.host;
          this.log.info('Found Denon receiver: ' + this.host + ' - connecting. Restart Homebridge once to also scan its inputs and stations.');
          try {
            const cp = path.join(this.api.user.persistPath(), this.cacheName);
            let c = {};
            try { c = JSON.parse(fs.readFileSync(cp, 'utf8')); } catch (e) { /* none */ }
            c.host = this.host;
            fs.writeFileSync(cp, JSON.stringify(c));
          } catch (e) { /* ignore */ }
          return;
        }
      } catch (e) { /* try again */ }
    }
  }
}
