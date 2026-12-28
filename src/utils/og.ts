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
          background: '#fafafa',
          color: '#181a18',
          fontFamily: 'Inter',
          borderTop: '14px solid #1b5e42',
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
                                  borderRadius: '8px',
                                  background: '#1b5e42',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '26px',
                                  fontWeight: 700,
                                  color: '#fafafa',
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
                                  color: '#181a18',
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
                            padding: '8px 18px',
                            borderRadius: '6px',
                            background: '#e7f2ec',
                            border: '1px solid #c6cdc5',
                            color: '#144732',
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
                            color: '#181a18',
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
                            color: '#555a55',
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
                      borderTop: '1px solid #e0e4df',
                      paddingTop: '22px',
                      fontSize: '21px',
                      color: '#555a55',
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: { color: '#1b5e42', fontWeight: 700 },
                          children: 'altworklab.web.id',
                        },
                      },
                      {
                        type: 'div',
                        props: {
                          style: { color: '#555a55' },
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
