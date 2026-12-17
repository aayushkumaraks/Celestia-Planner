import { defineConfig, type WxtViteConfig } from 'wxt';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  vite: (): WxtViteConfig => ({
    plugins: [react(), tailwindcss()] as WxtViteConfig['plugins'],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
  }),
  manifest: ({ browser }) => ({
    name: 'Celestia Planner — Genshin Team Builder',
    description:
      'Analyze your HoYoLAB Genshin Impact roster, discover character roles & optimal teams, and get a resin-efficient level-up plan.',
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
    permissions: browser === 'firefox' ? ['storage'] : ['storage', 'sidePanel'],
    host_permissions: [
      'https://*.hoyolab.com/*',
      'https://raw.githubusercontent.com/*',
    ],
    action: {
      default_title: 'Open Celestia Planner',
    },
    side_panel: {
      default_path: 'sidepanel.html',
    },
    ...(browser === 'firefox'
      ? {
          browser_specific_settings: {
            gecko: {
              id: 'celestia-planner@aayushkumaraks.github.io',
              data_collection_permissions: {
                required: ['none'],
              },
            },
            gecko_android: {
              strict_min_version: '128.0',
            },
          },
        }
      : {}),
  }),
});
