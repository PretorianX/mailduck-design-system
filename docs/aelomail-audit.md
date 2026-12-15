# MailDuck і DuckWebmail · 15 грудня 2026

Статичний зріз локальних origin/main — DS f46a75a (0.5.1), DuckWebmail 666fcad. Переглянуто 64 каталоги компонентів, з них AppIcon містить лише Storybook. Браузер не запустився. Висновки не охоплюють фактичні стани інтерфейсу на пристроях.

## Пріоритети

1. **Контраст основної кнопки.** У src/components/Button/Button.tsx:40–41 білий onPrimary на кінцях градієнта duck дає 2,06–3,06 до 1, duck2 дає 1,81–2,06 до 1. Розраховано за відносною яскравістю кольорів без тіні. Обидві схеми потребують темного тексту або темнішого фону для звичайного тексту. Перевірити hover, disabled і всі споживачі onPrimary перед зміною. [WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) визначає мінімум 4,5 до 1 для звичайного активного тексту.
2. **Теми.** 38 зі 148 файлів TS/TSX реалізації та експортів містять hex або rgb/hsl. Підрахунок охоплює і порівняння. Розпочати з Button:60–90, IconButton:56–61 і кольору небезпечної дії #b42318 у DuckWebmail mail.module.css:684. Винести ролі кольорів у токени та перевірити обидві теми.
3. **Інтеграція.** DuckWebmail package.json фіксує 0.5.0. У d635e47 є 0.5.1, тому перед оновленням перевірити злиття. DsThemeBridge синхронізує схеми. З 11 нетестових TSX-файлів із прямими імпортами пакета два беруть лише типи. 16 імпортують Lucide. У ModuleShell почати зі спільних Mail, Calendar і Filter. Залишити відсутні в DS символи до появи рівнозначних замін. MailPage:297–298 і mail.module.css:2300,2898 дублюють ширини 220/240 px з WebmailLayout:35–36. Спільні токени зменшать ризик розходження на межах адаптивного макета.
4. **Документація та рух.** Усі 63 каталоги реалізацій мають тести, 61 має stories. Після аудиту додано історії WebmailModuleHeader та WebmailSidebarStack. 22 файли задають transition, лише Spinner локально враховує prefers-reduced-motion. Переглянути рух і масштабування окремо від простих змін кольору.

## Орієнтири 2026

Відповідність часткова. Теми, SVG із currentColor, спільні розміри та Storybook узгоджуються з практикою [Carbon](https://carbondesignsystem.com/elements/icons/usage/). IconButton має 30, 36 і 44 px, що перевищує [мінімум WCAG 24 CSS px](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) за заданими розмірами. Наступний крок за прикладом [Carbon v11](https://www.carbondesignsystem.com/getting-started/migrating/guide/overview) — систематично застосувати семантичні токени в усіх схемах. Оцінка стосується темізації, доступності та іконографіки. Візуальну актуальність цілих екранів треба перевірити в браузері.

## AeloMail

Для LandingPage/pricingData.ts додано відповідності instant → InstantMailIcon, short-address → ShortAddressIcon, private → EnvelopeLockIcon. Перегляд у Components/Icons → AeloMail. Після випуску пакета можна замінити локальний PillarIcon у LandingPage.tsx. Поруч із видимим заголовком залишити іконки декоративними.
