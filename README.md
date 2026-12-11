<p align="center"><img src="icon-512.png" width="120" alt=""></p>

<p align="center"><img src="icon.svg" width="96" alt="Denon sound modes"></p>


# homebridge-denon-soundmode

[![Donate](https://img.shields.io/badge/Donate-PayPal-blue?logo=paypal)](https://paypal.me/orenasher)

Homebridge plugin that exposes the sound modes (surround modes) of a Denon AVR as HomeKit switches, with status feedback. Modes are grouped into one accessory (tile) per group.

<!-- community-links:start -->
> [!TIP]
> **💬 Apple Home Israel · בית חכם – the smart-home community on WhatsApp**
> Get help with setup, ask questions, share ideas, and be the first to hear about new plugins and updates.
>
> [![Join the WhatsApp community](https://img.shields.io/badge/WhatsApp-Join%20the%20community-25D366?logo=whatsapp&logoColor=white&style=for-the-badge)](https://chat.whatsapp.com/CeHGsakbDbu6c12ygPSpp5) [![Follow the WhatsApp channel](https://img.shields.io/badge/WhatsApp-Follow%20the%20channel-128C7E?logo=whatsapp&logoColor=white&style=for-the-badge)](https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M)
>
> **💬 קהילת בית חכם – Apple Home Israel בוואטסאפ**
> עזרה בהתקנה, שאלות, רעיונות לאוטומציות – והכי חשוב: שומעים ראשונים על פלאגינים חדשים ועדכונים.
> 👥 **[הצטרפו לקהילה](https://chat.whatsapp.com/CeHGsakbDbu6c12ygPSpp5)** · 📢 **[עקבו אחרי הערוץ](https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M)**
<!-- community-links:end -->

## Tested hardware

**Developed and tested only on a Denon AVR-X2400H.** Other Denon or Marantz receivers may report different mode names or use different commands, and are untested. Reports for other models are welcome.

## How it works

The plugin keeps a single Telnet connection (port 23) to the receiver, polls the current mode with `MS?`, and sets a mode with `MS<command>`. It does not use the HTTP API, which returns 403 or empty answers on some models.

## Known limits

- The status name reported by the receiver can differ from the command name. Example on the X2400H: the command `DOLBY DIGITAL` is reported as `DOLBY SURROUND`, and `DTS SURROUND` with a PCM source is reported as `NEURAL:X`. Use the optional `match` regex for these cases.
- Confirmed on the X2400H: `STEREO`, `PURE DIRECT`, `DOLBY DIGITAL`, `DTS SURROUND`. Other mode names were observed in receiver status reports but their commands were not all verified.
- `AURO3D`, `AURO2DSURR` and `ALL ZONE STEREO` did not respond on the X2400H.
- Toggling a whole group tile in the Home app is ignored on purpose, so the receiver does not get all modes at once. Pick a single switch instead.
- Denon limits simultaneous Telnet connections. If another integration holds them, this plugin may not connect.

## Config

Use the settings screen in Homebridge UI, or edit config.json. Each mode has `name`, `command` (the text after `MS`), and optionally `match` (a regex for the reported status) and `stateless` (a button with no status).

## License

MIT

## Groups, All Zone Stereo and Auto (1.1.0)

- Set `"allZoneStereo": true` on a group to add an All Zone Stereo switch (`MNZST ON` / `MNZST OFF`). While it is on, the receiver reports `ALL ZONE STEREO` instead of the underlying mode, and choosing any other mode switches it off first.
- A mode without `command` is status-only: its switch follows the receiver, but pressing it does nothing. Example: `DTS Virtual:X` on the X2400H is reported as `VIRTUAL:X`, but no command that selects it was found.
- `Auto` (`MSAUTO`) works, but the receiver then reports the mode it chose (for example `STEREO`), so it is a button without status.

## Support

If this plugin saves you time, you can buy me a coffee: [paypal.me/orenasher](https://paypal.me/orenasher). Thank you!

<!-- community-links-footer:start -->
## 💬 Community · קהילה

**English** – Join **Apple Home Israel**, the smart-home community on WhatsApp: help with setup, questions, automation ideas, and news about new plugins and updates first.

- 👥 [Join the WhatsApp community](https://chat.whatsapp.com/CeHGsakbDbu6c12ygPSpp5)
- 📢 [Follow the WhatsApp channel](https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M)

**עברית** – הצטרפו לקהילת **בית חכם – Apple Home Israel** בוואטסאפ: עזרה בהתקנה, שאלות, רעיונות לאוטומציות, ושומעים ראשונים על פלאגינים חדשים ועדכונים.

- 👥 [הצטרפו לקהילה בוואטסאפ](https://chat.whatsapp.com/CeHGsakbDbu6c12ygPSpp5)
- 📢 [עקבו אחרי הערוץ בוואטסאפ](https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M)
<!-- community-links-footer:end -->
