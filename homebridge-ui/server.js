'use strict';
// Settings screen server: the settings page itself is in public/index.html
const fs = require('fs');
const path = require('path');
const { HomebridgePluginUiServer } = require('@homebridge/plugin-ui-utils');

class UiServer extends HomebridgePluginUiServer {
  constructor() {
    super();
    // what the plugin found on the receiver (written by the plugin at every start)
    this.onRequest('/lists', () => {
      let builtIn = [];
      try { builtIn = require('../index.js').INPUTS; } catch (e) { /* ignore */ }
      let cache = {};
      try {
        cache = JSON.parse(fs.readFileSync(path.join(this.homebridgeStoragePath, 'persist', 'denon-soundmode-scan.json'), 'utf8'));
      } catch (e) { /* the plugin has not scanned yet */ }
      return {
        inputs: builtIn.concat(Array.isArray(cache.extraInputs) ? cache.extraInputs : []),
        stations: Array.isArray(cache.stations) ? cache.stations : [],
        scanned: !!cache.host,
        templates: (() => { try { return require('../index.js').TEMPLATES.map((t) => ({ key: t.key, name: t.name, defaultOff: !!t.defaultOff, modes: t.modes.map((m) => ({ key: m.key, name: m.name, command: m.command || '', match: m.match || '', stateless: !!m.stateless })) })); } catch (e) { return []; } })(),
      };
    });
    // "Scan now": ask the receiver, remember what is new, give back the full lists
    this.onRequest('/scan', async (payload) => {
      const mod = require('../index.js');
      const file = path.join(this.homebridgeStoragePath, 'persist', 'denon-soundmode-scan.json');
      let cache = {};
      try { cache = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* none yet */ }
      let host = String((payload && payload.host) || '').trim();
      if (!host) host = cache.host || '';
      if (!host) {
        try { host = (await mod.discoverReceivers(4000))[0] || ''; } catch (e) { /* ignore */ }
      }
      if (!host) return { ok: false, error: 'no-receiver' };
      const port = Number(payload && payload.port) || 23;
      const res = await mod.scanReceiver(host, port);
      const extras = Array.isArray(cache.extraInputs) ? cache.extraInputs : [];
      const newInputs = [];
      for (const f of res.reported) {
        if (!mod.INPUTS.some((i) => i.code === f.code) && !extras.some((i) => i.code === f.code)) {
          extras.push(f); newInputs.push(f.code);
        }
      }
      const oldStations = Array.isArray(cache.stations) ? cache.stations : [];
      const newStations = res.stations.filter((st) => !oldStations.some((o) => o.name === st.name)).map((st) => st.name);
      cache.host = host;
      cache.extraInputs = extras;
      if (res.stations.length) cache.stations = res.stations;
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(cache));
      } catch (e) { res.errors.push('Could not save the result: ' + e.message); }
      return {
        ok: res.reported.length > 0 || res.stations.length > 0,
        host,
        errors: res.errors,
        reported: res.reported.length,
        inputs: mod.INPUTS.concat(extras),
        stations: Array.isArray(cache.stations) ? cache.stations : [],
        newInputs,
        newStations,
      };
    });
    // sound modes the receiver reported (kept by the plugin), and whether a group already has each one
    this.onRequest('/modes', (payload) => {
      const mod = require('../index.js');
      let cache = {};
      try {
        cache = JSON.parse(fs.readFileSync(path.join(this.homebridgeStoragePath, 'persist', 'denon-soundmode-scan.json'), 'utf8'));
      } catch (e) { /* nothing seen yet */ }
      const seen = Array.isArray(cache.seenModes) ? cache.seenModes : [];
      const groups = payload && payload.groups;
      return { modes: seen.map((m) => ({ mode: m, covered: mod.modeIsCovered(m, groups) })) };
    });
    // can the user's own groups be replaced by the ready-made ones without changing anything in Home?
    this.onRequest('/migrate', (payload) => {
      const mod = require('../index.js');
      return mod.planMigration(payload && payload.groups, payload && payload.templates);
    });
    // "Test connection": does the receiver answer, and which model is it
    this.onRequest('/test', async (payload) => {
      const mod = require('../index.js');
      let host = String((payload && payload.host) || '').trim();
      if (!host) {
        try { host = (await mod.discoverReceivers(4000))[0] || ''; } catch (e) { /* ignore */ }
      }
      if (!host) return { ok: false, error: 'no-receiver' };
      return mod.testReceiver(host, payload && payload.port);
    });
    this.ready();
  }
}

(() => new UiServer())();
