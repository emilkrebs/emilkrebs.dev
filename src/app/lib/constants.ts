export const SITE_URL = "https://emilkrebs.dev";
export const SITE_NAME = "Emil Krebs";
// The name used in China.
export const CHINESE_NAME = "爱米尔";

export const EMAIL_ADDRESS = "hello@emilkrebs.dev";
export const PHONE_NUMBER = "+49 157 74601 701";

export const LINKEDIN_URL = "https://linkedin.com/in/emilkrebs";
export const GITHUB_URL = "https://github.com/emilkrebs";
// Profiles declared in the Person entity's sameAs; both are public and verifiable.
export const MEDIUM_URL = "https://medium.com/@emilkrebs";
export const NPM_URL = "https://www.npmjs.com/~emilkrebs";

// Chinese site only: WeChat has no profile URL, so the QR card is shown instead.
export const WECHAT_ID = "emilkrebs";
export const WECHAT_QR_PATH = "/pictures/wechat.webp";

export const RESUME_PATH = "/resume.pdf";

// The .bio DSL playground: a separate Vite app, served same-origin in the static build
// and from the Vite dev server in development.
export const PLAYGROUND_PATH = `${process.env.NEXT_PUBLIC_PLAYGROUND_URL ?? ""}/playground/`;

/** The heading in content/imprint.md that lists the photographs behind the collage. */
export const PHOTO_CREDITS_ANCHOR = "photo-credits";
