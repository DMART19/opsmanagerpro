# OpsManagerPro for iPhone

On macOS with Xcode 16+, Node 22 and the existing web project's production environment (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY), run from the repository root:

```sh
npm install
cd iphone
npm install
npm run prepareApp
npm run open
```

Stop if any command fails. The script generates the local iOS Swift Package Manager project, syncs the production assets and builds for the simulator. Repeat prepareApp after web changes. Select the App target, choose your signing team, confirm the provisional com.dmart19.opsmanagerpro identifier and run on your iPhone. Keep a backup of any local native changes because ios/ is ignored.

Before distribution verify Supabase functions allow capacitor://localhost, configure authentication return links for email and OAuth, review privacy manifests for Filesystem, supply icons and review billing links. Test with a sandbox workspace. Exercise demo, login, inventory spreadsheet import, pallet dimension capture, 3D placement, trailer loading, shipment summary, save/reopen, export to Files, people, calendar, settings, analytics, permission gates and sign out. Check small screens, landscape, keyboard, interrupted network and background recovery. Exports use the app cache until iOS clears it.