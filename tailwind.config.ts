import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class', // 启用基于类的暗色模式
  theme: {
    extend: {
      // 移除自定义颜色配置，让 Tailwind 使用默认的响应式颜色
    },
  },
  plugins: [],
} satisfies Config;
