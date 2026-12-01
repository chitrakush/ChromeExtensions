# Work Time Blocker

A small Chrome extension that blocks distracting websites during work hours. Instead of the site, you see how many times you tried to open it today, and this message:

> It's blocked in work time and you are allowed to GET BORED, drink some water and take a deep breath instead.

There is no password. The goal is to make you notice the habit, not to lock you out.

## Features

- **Your own block time:** blocks sites Monday to Friday, during the hours you set in the toolbar popup, using your computer's clock. It starts as 10:00 AM to 6:00 PM.
- **Daily count:** counts your attempts to open each site during work hours, and starts again each day. Refreshing the block page doesn't add to the count.
- **Your own list:** YouTube and Instagram are included. Add or remove any site from the toolbar popup.
- **Subdomains included:** blocking `youtube.com` also blocks `m.youtube.com` and `music.youtube.com`.
- **Open tabs too:** tabs already on a blocked site are blocked within about a minute of work time starting. Save anything you are typing there first. These don't add to the count.
- **After work:** the block page shows a link to continue to the site.

## Install in Chrome

Requires Chrome 123 or newer on a computer. The extension is not on the Chrome Web Store, so you load it from a folder.

1. Download the code: on the [repository page](https://github.com/chitrakush/ChromeExtensions), click **Code > Download ZIP** and unzip it. Or clone it:

   ```
   git clone https://github.com/chitrakush/ChromeExtensions.git
   ```

2. Move the folder somewhere permanent. Chrome loads the extension from it, so it stops working if you move or delete the folder.
3. Open `chrome://extensions` in Chrome.
4. Turn on **Developer mode** (top right).
5. Click **Load unpacked** and select the `website-blocker` folder (the one containing `manifest.json`).
6. Click the puzzle-piece icon in the toolbar and pin **Work Time Blocker**.

The extension works only in the Chrome profile where you install it. To block sites in Incognito windows as well, open the extension's **Details** page and turn on **Allow in Incognito**.

## Use it

- **Add a site:** click the extension icon, type an address such as `example.com`, and click **Add**. Or open the site and click **Block [site]**.
- **Remove a site:** click the extension icon, then **Remove** next to the site.
- **Set the block time:** click the extension icon, choose a start and end time, and click **Save**. It applies right away, including to open tabs. The end must be later than the start on the same day, so the block time can't run past midnight.

## Customize it

After any edit, click the reload icon on the extension's card in `chrome://extensions`.

- **Days:** change `isWorkTime` in `common.js`, and the days shown in `popup.html`.
- **Message:** edit the text in `blocked.html`.

## Update

Get the latest code (`git pull`, or download the ZIP again and replace the files in the same folder), then click the reload icon on the extension's card in `chrome://extensions`.

## Uninstall

Open `chrome://extensions` and click **Remove** on Work Time Blocker. This also deletes your site list, block time and counts.

## Privacy

The extension has no servers, analytics or tracking. Your site list, block time and counts are stored by Chrome on your computer.

| Permission | Why it is needed |
|---|---|
| `storage` | Save your site list, block time and daily counts |
| `tabs` | Find open tabs on blocked sites and show the block page |
| `webNavigation` | Detect when you open a blocked site |
| `alarms` | Check open tabs once a minute during work hours |

Chrome may describe these as permission to "read your browsing history". The extension checks addresses against your list and doesn't record the other sites you visit.

## Limitations

- It blocks websites only in Chrome, not in other browsers or phone apps.
- You can turn it off or remove it at any time.

## License

[MIT](LICENSE). This license applies only to the contents of this `website-blocker` folder, not to anything else in the repository.
