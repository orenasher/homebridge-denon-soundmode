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
      };
    });
    this.ready();
  }
}

(() => new UiServer())();
