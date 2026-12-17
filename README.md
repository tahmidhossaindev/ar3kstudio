# AR3K Studio Portfolio

React + Vite + Tailwind CSS (JavaScript) portfolio featuring **Portraits**, **Couples**, and **Events** galleries.

## Development

```bash
npm install
npm run dev
```

## EmailJS Contact Form Setup (`ar3k26@gmail.com`)

1. Create a free account at [EmailJS](https://www.emailjs.com/), connect your Gmail service (`ar3k26@gmail.com`), and create an email template using variables `{{from_name}}`, `{{from_email}}`, `{{session_type}}`, and `{{message}}`.
2. Copy `.env.example` to `.env` and add your keys:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

## Adding Images & Videos

1. Drop images into `public/images/` and videos (`.mp4` / `.webm`) into `public/videos/`.
2. Update `src/data/portfolio.js` — any category cover or gallery item supports `type: 'image'` or `type: 'video'`.
