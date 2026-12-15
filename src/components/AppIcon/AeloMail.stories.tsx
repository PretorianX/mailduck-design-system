import type { Meta, StoryObj } from '@storybook/react';

export default { title: 'Brand/AeloMail' } satisfies Meta;

export const AppIcons: StoryObj = {
  render: () => (
    <figure style={{ margin: 0, overflowWrap: 'anywhere' }}>
      <figcaption>AeloMail · Cherry 10 · Web and iOS</figcaption>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'end',
          gap: 24,
        }}
      >
        {(
          [
            'favicon.svg',
            'favicon-16.png',
            'favicon-32.png',
            'mark.svg',
            'apple-touch-icon.png',
            'icon-192.png',
            'icon-512.png',
            'ios-1024.png',
          ] as const
        ).map((file, i) => {
          const size = [16, 16, 32, 64, 96, 128, 160, 192][i];
          return (
            <a
              key={file}
              href={`./aelomail/${file}`}
              download
              style={{ color: 'inherit' }}
            >
              <img
                src={`./aelomail/${file}`}
                width={size}
                height={size}
                alt=""
              />
              <br />
              {file}
            </a>
          );
        })}
      </div>
    </figure>
  ),
};

export const BrandStudies: StoryObj = {
  render: () => (
    <>
      <h2>Color studies · 09–12 · Futura</h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))',
          gap: 20,
        }}
      >
        {[
          ['09', 'Graphite', '#62666B'],
          ['10', 'Cherry · Selected', '#B72C43'],
          ['11', 'Meadow', '#679D31'],
          ['12', 'Rose', '#F36B98'],
          ['05', 'Lagoon', '#009D98'],
          ['06', 'Ultramarine', '#4767EF'],
          ['07', 'Saffron', '#FFB514'],
          ['08', 'Orchid', '#9052D9'],
        ].map(([id, name, accent]) => {
          const src = './aelomail/wing-' + id + '.svg';
          return (
            <section
              key={id}
              style={{
                background: '#fff',
                color: '#29292E',
                padding: 20,
                borderRadius: 18,
              }}
            >
              <strong>
                {id} · {name}
              </strong>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontFamily: 'Futura, sans-serif',
                  fontWeight: 500,
                  fontSize: 'clamp(30px,5vw,48px)',
                  letterSpacing: '-0.035em',
                  marginBlock: 24,
                }}
              >
                <img src={src} width={76} height={76} alt="" />
                AeloMail
              </div>
              {[false, true].map((dark) => (
                <div
                  key={String(dark)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: 10,
                    borderRadius: 12,
                    background: dark ? '#192c41' : '#fff',
                    color: dark ? '#fff' : '#192c41',
                  }}
                >
                  {[16, 24, 40].map((size) => (
                    <img
                      key={size}
                      width={size}
                      height={size}
                      src={src}
                      alt={size + 'px'}
                    />
                  ))}
                  <code>{dark ? accent : '#ED681C'}</code>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <h2>First studies</h2>
      <FirstStudies />
    </>
  ),
};

const FirstStudies = () => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%,320px), 1fr))',
      gap: 24,
    }}
  >
    {[
      ['01', 'Updraft', 'Avenir Next', '600'],
      ['02', 'A in flight', 'Futura', '500'],
      ['03', 'Cloud duck', 'Avenir Next', '700'],
      ['04', 'Air letter', 'Gill Sans', '600'],
    ].map(([id, name, font, weight]) => (
      <section key={id}>
        <h3>
          {id} · {name}
        </h3>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: font + ', sans-serif',
            fontWeight: weight,
            fontSize: 44,
            letterSpacing: '-0.035em',
          }}
        >
          <img
            width={80}
            height={80}
            src={`./aelomail/study-${id}.svg`}
            alt=""
          />
          AeloMail
        </div>
        <p>
          {font} · {weight}
        </p>
        {[16, 24, 40].map((size) => (
          <img
            key={size}
            width={size}
            height={size}
            style={{ marginRight: 16 }}
            src={`./aelomail/study-${id}.svg`}
            alt={`${size}px`}
          />
        ))}
      </section>
    ))}
  </div>
);
