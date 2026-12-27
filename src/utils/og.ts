import { readFile } from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import { SITE_TITLE } from '../consts';

let initialized = false;
let fontRegular: Buffer | null = null;
let fontBold: Buffer | null = null;

async function ensureInitialized() {
  if (initialized && fontRegular && fontBold) return;

  const root = process.cwd();
  const [wasmBuf, regBuf, boldBuf] = await Promise.all([
    readFile(path.join(root, 'node_modules/@resvg/resvg-wasm/index_bg.wasm')),
    readFile(path.join(root, 'src/assets/fonts/Inter-Regular.ttf')),
    readFile(path.join(root, 'src/assets/fonts/Inter-Bold.ttf')),
  ]);

  if (!initialized) {
    try {
      await initWasm(wasmBuf);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('Already initialized')) throw err;
    }
    initialized = true;
  }

  fontRegular = regBuf;
  fontBold = boldBuf;
}

export type OgImageOptions = {
  title: string;
  subtitle: string;
  badge: string;
  meta?: string;
};

export async function renderOgPng({
  title,
  subtitle,
  badge,
  meta = 'altworklab.web.id',
}: OgImageOptions): Promise<Uint8Array> {
  await ensureInitialized();

  const titleSize = title.length > 62 ? 46 : title.length > 42 ? 52 : 58;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          background: 'linear-gradient(135deg, #0b1120 0%, #0f172a 55%, #0c2340 100%)',
          color: '#f8fafc',
          fontFamily: 'Inter',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                width: '1072px',
                height: '518px',
                margin: '56px 64px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                          },
                          children: [
                            {
                              type: 'div',
                              props: {
                                style: {
                                  width: '44px',
                                  height: '44px',
                                  borderRadius: '11px',
                                  background: '#0284c7',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '26px',
                                  fontWeight: 700,
                                  color: '#ffffff',
                                },
                                children: 'A',
                              },
                            },
                            {
                              type: 'div',
                              props: {
                                style: {
                                  fontSize: '28px',
                                  fontWeight: 700,
                                  letterSpacing: '-0.02em',
                                  color: '#f8fafc',
                                },
                                children: SITE_TITLE,
                              },
                            },
                          ],
                        },
                      },
                      {
                        type: 'div',
                        props: {
                          style: {
                            display: 'flex',
                            padding: '10px 22px',
                            borderRadius: '999px',
                            background: 'rgba(56, 189, 248, 0.16)',
                            border: '1px solid rgba(56, 189, 248, 0.4)',
                            color: '#7dd3fc',
                            fontSize: '20px',
                            fontWeight: 700,
                          },
                          children: badge,
                        },
                      },
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '20px',
                      width: '100%',
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: `${titleSize}px`,
                            fontWeight: 700,
                            lineHeight: 1.15,
                            letterSpacing: '-0.03em',
                            color: '#ffffff',
                          },
                          children: title,
                        },
                      },
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: '24px',
                            lineHeight: 1.42,
                            color: '#94a3b8',
                          },
                          children: subtitle,
                        },
                      },
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid rgba(148, 163, 184, 0.25)',
                      paddingTop: '22px',
                      fontSize: '21px',
                      color: '#cbd5e1',
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: { color: '#38bdf8', fontWeight: 700 },
                          children: 'altworklab.web.id',
                        },
                      },
                      {
                        type: 'div',
                        props: {
                          style: { color: '#94a3b8' },
                          children: meta,
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: fontRegular!, weight: 400, style: 'normal' },
        { name: 'Inter', data: fontBold!, weight: 700, style: 'normal' },
      ],
    }
  );

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });
  return resvg.render().asPng();
}
