import type { Meta, StoryObj } from '@storybook/react';
import * as Ducks from '../Icons/DuckIcons';

export default {
  title: 'Brand/Launcher icons',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

const mark = './aelomail/mark.svg';
export const Launcher: StoryObj = {
  render: () => (
    <div style={{ padding: 16 }}>
      <h2>Cherry · launcher masks</h2>
      <p>Illustrative masks. Select an asset to download it.</p>
      {['#FBF8F3', '#222831'].map((background, i) => (
        <div
          key={background}
          style={{
            background,
            color: i ? 'white' : '#222831',
            padding: 20,
            display: 'flex',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          {[
            'iOS',
            'Android · circle',
            'Android · rounded',
            'Themed · Android',
          ].map((name, j) => (
            <a
              key={name}
              href={
                j ? './aelomail/android-icons.zip' : './aelomail/ios-1024.png'
              }
              download
              style={{ color: 'inherit', textAlign: 'center' }}
            >
              <span
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  width: 88,
                  height: 88,
                  borderRadius: ['22%', '50%', '28%', '50%'][j],
                  background: j === 3 ? '#F8DADE' : '#FFF9F2',
                  overflow: 'hidden',
                  margin: '0 auto 12px',
                }}
              >
                {j === 3 ? (
                  <span
                    style={{
                      width: 74,
                      height: 74,
                      background: '#642031',
                      mask: 'url(' + mark + ') center / contain no-repeat',
                    }}
                  />
                ) : (
                  <img
                    src={j ? mark : './aelomail/ios-1024.png'}
                    width={j ? 74 : 88}
                    alt=""
                  />
                )}
              </span>
              {name}
            </a>
          ))}
        </div>
      ))}
      <p>
        iOS · 1024 px RGB · Android · adaptive foreground and background, API 33
        monochrome
      </p>
    </div>
  ),
};

export const MailDuckAlternatives: StoryObj = {
  render: () => (
    <div style={{ padding: 16 }}>
      <h2>MailDuck · alternate glyphs</h2>
      {Object.entries(Ducks).map(([name, Icon]) => (
        <p key={name}>
          <Icon size={20} /> <Icon size={32} /> {name}
        </p>
      ))}
    </div>
  ),
};
