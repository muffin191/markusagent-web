# Agent Starter for React

This is a starter template for [LiveKit Agents](https://docs.livekit.io/agents) that provides a simple voice interface using [Agents UI](https://livekit.io/ui) components and [LiveKit JavaScript SDK](https://github.com/livekit/client-sdk-js). It supports [voice](https://docs.livekit.io/agents/start/voice-ai), [transcriptions](https://docs.livekit.io/agents/build/text/), and [virtual avatars](https://docs.livekit.io/agents/integrations/avatar).

Also available for:
[Android](https://github.com/livekit-examples/agent-starter-android) • [Flutter](https://github.com/livekit-examples/agent-starter-flutter) • [Swift](https://github.com/livekit-examples/agent-starter-swift) • [React Native](https://github.com/livekit-examples/agent-starter-react-native)

<picture>
  <source srcset="./.github/assets/readme-hero-dark.webp" media="(prefers-color-scheme: dark)">
  <source srcset="./.github/assets/readme-hero-light.webp" media="(prefers-color-scheme: light)">
  <img src="./.github/assets/readme-hero-light.webp" alt="App screenshot">
</picture>

### Features:

- Real-time voice interaction with LiveKit Agents
- Camera video streaming support
- Screen sharing capabilities
- Audio visualization and level monitoring
- Virtual avatar integration
- Light/dark theme switching with system preference detection
- Customizable branding, colors, and UI text via configuration

This template is built with Next.js and is free for you to use or modify as you see fit.

### Project structure

This starter uses the [Agents UI](https://livekit.io/ui) components for core UI elements like media controls, audio visualizers, chat transcripts, and providing session data. Shadcn installs components into `components/` folder so you can customize them like any other local component.

```
agent-starter-react/
├── app/
│   ├── api/
├── components/
│   ├── agents-ui/     - Agents UI components
│   ├── ai-elements/   - AI Elements components
│   ├── app/           - App-specific components
│   ├── ui/            - Primitive shadcn/ui components
├── fonts/
├── hooks/
├── lib/
├── public/
└── package.json
```

Business logic lives within the `components/app` folder. It's here where the application's state and behavior is managed and the various Shadcn UI components are composed together.

| File                  | Description                                                                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `session-view.tsx`    | Initializes the application, and LiveKit session. Renders the view controller and session UI including chat transcript, media tiles, and control bar. |
| `view-controller.tsx` | Manages the transitions between the welcome and session views based on the LiveKit session state.                                                     |
| `welcome-view.tsx`    | Renders the welcome UI when the LiveKit session is not connected.                                                                                     |
| `chat-transcript.tsx` | Manages the chat transcript transitions.                                                                                                              |
| `tile-layout.tsx`     | Manages the layout and transition of media tiles in various application states.                                                                       |

### Component usage

Most Agents UI components require access to a LiveKit session object for access to values like agent state or audio tracks. A Session object can be created from a [TokenSource](/reference/client-sdk-js/variables/TokenSource.html), and provided by wrapping the component in an [AgentSessionProvider](/reference/components/shadcn/component/agent-session-provider).

See [`components/app/app.tsx`](./components/app/app.tsx) for an example of how this is done in this app.

### Customizing components

Agents UI components, like most Shadcn compopnents, take as many primitive attributes as possible. For example, the [AgentControlBar](/reference/components/shadcn/component/agent-control-bar/page.mdoc) component extends `HTMLAttributes<HTMLDivElement>`, so you can pass any props that a div supports. This makes it easy to extend the component with your own styles or functionality.

You can edit any Agents UI component's source code in the `components/agents-ui` directory. For style changes, we recommend passing in tailwind classes to override the default styles. Take a look at the source code to get a sense of how to override a component's default styles.

### Updating components

To update the Agents UI components to the latest publication, run the following command:

```bash
pnpm shadcn:install
```

> [!NOTE]
> The CLI will ask before overwriting any modified files so you can avoid losing any customizations you might have made.

### Installing components

```bash
pnpm dlx shadcn@latest add @agents-ui/{component-name-a} @agents-ui/{component-name-b}
```

## Getting started

> [!TIP]
> If you'd like to try this application without modification, you can deploy an instance in just a few clicks with [LiveKit Cloud Sandbox](https://cloud.livekit.io/projects/p_/sandbox/templates/agent-starter-react).

[![Open on LiveKit](https://img.shields.io/badge/Open%20on%20LiveKit%20Cloud-002CF2?style=for-the-badge&logo=external-link)](https://cloud.livekit.io/projects/p_/sandbox/templates/agent-starter-react)

Run the following command to automatically clone this template.

```bash
lk app create --template agent-starter-react
```

Then run the app with:

```bash
pnpm install
pnpm dev
```

And open http://localhost:3000 in your browser.

You'll also need an agent to speak with. Try our starter agent for [Python](https://github.com/livekit-examples/agent-starter-python), [Node.js](https://github.com/livekit-examples/agent-starter-node), or [create your own from scratch](https://docs.livekit.io/agents/start/voice-ai/).

## Configuration

This starter is designed to be flexible so you can adapt it to your specific agent use case. You can easily configure it to work with different types of inputs and outputs:

#### Example: App configuration (`app-config.ts`)

```ts
export const APP_CONFIG_DEFAULTS: AppConfig = {
  companyName: 'LiveKit',
  pageTitle: 'LiveKit Voice Agent',
  pageDescription: 'A voice agent built with LiveKit',

  supportsChatInput: true,
  supportsVideoInput: true,
  supportsScreenShare: true,
  isPreConnectBufferEnabled: true,

  logo: '/lk-logo.svg',
  accent: '#002cf2',
  logoDark: '/lk-logo-dark.svg',
  accentDark: '#1fd5f9',
  startButtonText: 'Start call',

  // agent dispatch configuration
  agentName: undefined,

  // LiveKit Cloud Sandbox configuration
  sandboxId: undefined,
};
```

You can update these values in [`app-config.ts`](./app-config.ts) to customize branding, features, and UI text for your deployment.

> [!NOTE]
> The `sandboxId` is for the LiveKit Cloud Sandbox environment.
> It is not used for local development.

#### Environment Variables

You'll also need to configure your LiveKit credentials in `.env.local` (copy `.env.example` if you don't have one):

```env
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_URL=https://your-livekit-server-url

# Agent dispatch (https://docs.livekit.io/agents/server/agent-dispatch)
# Leave AGENT_NAME blank to enable automatic dispatch
# Provide an agent name to enable explicit dispatch
AGENT_NAME=
```

These are required for the voice agent functionality to work with your LiveKit project.

For local chat development, run Ollama and pull the text and vision models:

```sh
ollama pull mistral
ollama pull qwen2.5vl:3b
```

With no OpenAI key, development defaults to Ollama using `http://127.0.0.1:11434`,
`mistral:latest` for text, and `qwen2.5vl:3b` for image input. Override these with
`AI_PROVIDER=ollama`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, and `OLLAMA_VISION_MODEL`. Image uploads
and pasted images must be JPEG, PNG, or WebP under 8 MB. The Capture button prompts you to choose
a screen or window; while sharing is active, each message sends one resized current frame to the
local Ollama vision model. Click **Stop sharing** to end capture; no frames are sent automatically.
The image model is kept loaded for 10 minutes to reduce cold-start delay. Ollama must be running on
the same machine as the Next.js server; a Vercel deployment cannot reach your computer's `localhost`.
The **Webcam** button requests camera permission, shows a local preview, and uses the same
on-demand snapshots and periodic updates while enabled. Click **Stop cam** to turn the camera off.
Snapshots are sent to the local Ollama instance for analysis and are not saved as image files by
the app.

To use OpenAI directly, set `AI_PROVIDER=openai`, `OPENAI_API_KEY`, and optionally `OPENAI_MODEL`
(defaults to `gpt-6.3-astra`) and `OPENAI_BASE_URL` (defaults to `https://api.openai.com/v1`).
The chat model selector can switch between local Mistral, Astra 6.2 Sol (`gpt-6.2-sol`), and Astra
6.3 (`gpt-6.3-astra`). Astra selections require `OPENAI_API_KEY`; the key stays on the server and
is never sent to the browser. Image, webcam, and screen inputs continue to use the configured local
Ollama vision model.

The optional browser helper uses the separate local Playwright Chromium session, not tabs in your
regular browser. Start the Flask backend on `127.0.0.1:5000` and set
`LOCAL_BROWSER_CONTROL_ENABLED=true` only for local use. It only opens public HTTP(S) pages,
blocks requests to private/local network addresses, and reads visible page text. You can search the
current site through a same-site GET search form. In the Browser tools task field, enter short
commands such as “search white Nike shoes”, “clik 5th img”, “open 3rd result”, “click 2nd link”,
“add to cart”, or “click Continue shopping”. Common command and visible-label spelling mistakes are
corrected when the intended action is clear; Markus asks for confirmation before acting. Numbered
image, link, and button commands act on visible page elements; which items are available depends on
the website. Search may first
dismiss Amazon’s “Continue shopping” prompt as part of the same
confirmed search. Navigation uses a bounded DOM-ready wait, and public-host DNS results are cached
briefly to avoid slowing pages with many assets. Empty or blocked pages are reported as errors
instead of appearing to load successfully. Search, result selection, exact-text clicks, and cart
additions each require confirmation.
Product-result selection currently supports Amazon-style product cards and common search-result
layouts. Purchase and checkout controls are blocked and must be completed manually. It does not
expose desktop mouse/keyboard control, arbitrary form filling, or unconfirmed browser actions.

For owner-only browser control from the hosted site without deploying a second backend, you can run
`hosted_browser_tunnel.py` on the computer running the local Flask backend, then publish only its
browser-action routes through a temporary Cloudflare Quick Tunnel. The bridge can also relay chat
to locally running Ollama, so normal Mistral chat does not need OpenAI API billing. Set
`AUTOMATION_ACCESS_KEY` to the same random value (32+ characters) on the tunnel process and in the website deployment; set
`BROWSER_BACKEND_URL` in the website deployment to the tunnel's HTTPS URL. Also set
`BROWSER_CONTROL_ENABLED=true`, `BROWSER_CONTROL_PASSWORD` (20+ characters), and
`BROWSER_CONTROL_SESSION_SECRET` (32+ characters) on the website. Do not change
`JARVIS_BACKEND_URL`; it remains the chat/STS backend setting. The tunnel bridge binds only to
loopback, requires the shared key, and forwards only allowlisted browser and Ollama chat endpoints.
Hosted Mistral chat through the PC relay requires signing in to Markus first. Mistral text streams
into the chat as it is generated; outputs are capped to keep responses shorter. Image analysis uses
the original image and a shorter output cap, but response time depends on the PC and is not guaranteed.

The Quick Tunnel URL is temporary and changes when restarted. Browser tools only work while the
computer, local Flask backend, and tunnel are running. This is a free testing setup, not an always-on
production service. Keep secrets in deployment settings and environment variables, never in source
control. The browser itself is a shared single-owner session.

If you are deploying this web app to Vercel and want the STS and backend chat routes to work, set:

```env
JARVIS_BACKEND_URL=https://your-jarvis-backend.example.com
```

Those API routes proxy to your Jarvis backend for `/chat`, `/sts`, `/history`, and `/sts/status`.
Set `AI_PROVIDER=backend` to use the backend chat proxy even if an OpenAI API key is configured.
Never commit API keys to source control.

## Contributing

This template is open source and we welcome contributions! Please open a PR or issue through GitHub, and don't forget to join us in the [LiveKit Community Slack](https://livekit.io/join-slack)!
