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
  manifest: {
    name: 'Celestia Planner — Roster & Team Builder for Genshin Impact',
    description:
      'Analyze your HoYoLAB Genshin Impact roster, discover character roles & optimal teams, and get a resin-efficient level-up plan.',
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
    permissions: ['storage', 'sidePanel', 'activeTab'],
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
  },
});
