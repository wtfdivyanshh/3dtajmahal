# 3D Taj Mahal

[Explore the live walkthrough](https://3dtajmahal.pages.dev/) · Built by [@wtfdivyanshh](https://x.com/wtfdivyanshh)

![The Taj Mahal and reflecting pool at sunset](docs/preview.jpg)

Walk from the reflecting pool to the marble terrace, step into the central chamber, or fly above the gardens at sunset. This is an artistic reconstruction of the Taj Mahal in Agra with a simplified interior.

## Visit together

Tap **Explore** to join the public garden as a guest. Up to 12 visitors can share a session. No account or personal invite is needed.

- **Chat** opens the public message thread. Everyone in the garden can read it.
- **Meet** moves you beside a visitor when there is a clear spot nearby.
- **Mic off** lets you opt into proximity voice. Both people must allow microphone access and enable their mics. Voices are loudest within 4 metres, fade with distance and cut out at 12 metres.
- **Mute** hides a visitor's messages and silences their audio. **Explore solo** leaves the shared session.

Voice uses direct WebRTC connections. Peers may see each other's IP addresses. Some networks block direct connections. The project does not include a TURN relay. Distance checks run on the client and are not a privacy boundary. Use public chat only for messages you are comfortable sharing.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Look around | Drag | Swipe |
| Walk | WASD or arrows | Joystick |
| Run | Hold Shift or toggle Run | Run |
| Change camera | V | First person / Third person |
| Fly or land | F | Fly / Land |
| Ascend or descend | E / Q | Up / down |
| Sit or lie down | C / L | Sit / Lie down |
| Get up | Move | Stand up |
| Jump to a landmark | Map icon | Map icon |

Try the bench, shaded lawn and garden deck. Use the sun icon to switch between daylight and sunset, and the sound icon for footsteps, birds and fountains.

## Run locally

Use Node.js 24 or newer. The front-end libraries and assets are bundled. No package installation or cloud credentials are needed.

~~~sh
npm start
~~~

Open [the local walkthrough](http://127.0.0.1:3000/) in two tabs to test chat. Your local visitors are separate from the live site. The local server stores session data in memory and clears it on restart.

~~~sh
npm test
~~~

The tests cover guest presence, public chat, signaling, capacity, expiration and voice distance. They do not capture microphone audio.

## Host your own copy

This export uses a standalone Pages Function for multiplayer. It does not change the existing live deployment.

1. Connect the repository to a new Cloudflare Pages project. Use the repository root, no framework, no build step and the output directory **public**.
2. Create a fresh D1 database and run the SQL from **drizzle/0000_powerful_iron_patriot.sql** once in that database.
3. Bind the database to the Pages project as **DB** and redeploy. Use HTTPS for voice.
4. Open the deployed site in two browsers, tap Explore in each, and check that both show two visitors. Test microphones on separate devices.

GitHub Pages alone can serve static assets but cannot run the multiplayer API. The included local server is for development only. Before opening a public instance to a large audience, review rate limits, moderation and database usage.

## Source guide

- **public/walk.js** builds the monument, camera, movement and rest controls.
- **public/garden.js**, **stone.js**, **bounds.js** and **ambience.js** handle scenery, surfaces, collision and sound.
- **public/traveller.js** animates the character.
- **public/social.js** and **public/range.js** handle guest avatars, chat and proximity voice.
- **worker/meet.js** handles guest state, recent messages and WebRTC signaling.
- **functions/meet.js** exposes the handler at /meet. **server.js** runs it locally.

## Credits

See [asset credits](public/credits.txt) and the [Three.js MIT license](public/three-license.txt). Some architectural textures incorporate supplied photographic details. No blanket license is granted for the project or those photographs.
