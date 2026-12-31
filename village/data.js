// The GitHub road has three quarters. Each stop here gets one card; the buildings of a stop are in roads.js.
// The parish app and the church site are private projects Stefan chose to show.
export const repos = [
  { id: 'ng-checkup', label: ['ng-checkup', 'ng-checkup'], en: 'A one-minute modernization report for any Angular codebase.<span class="deeponly"> The big screen shows its report on a real open-source app.</span><span class="flat"> The picture shows its report on a real open-source app.</span>', sr: 'Извештај о модернизацији било ког Angular кода за један минут.<span class="deeponly"> На великом екрану је његов извештај о једној правој open-source апликацији.</span><span class="flat"> На слици је његов извештај о једној правој open-source апликацији.</span>' },
  { id: 'plugins', label: ['ng-checkup where you work', 'ng-checkup тамо где радиш'], en: 'The same checks in the editor, in the browser and on every pull request.', sr: 'Исте провере у едитору, у прегледачу и на сваком pull request-у.' },
  { id: 'parohija', label: ['My Parish', 'Моја Парохија'], en: 'Also known as Pomoćnik: a mobile and web app that keeps a priest’s families, slavas and visits in one place. In 22 languages.', sr: 'Помоћник: мобилна и веб апликација у којој су свештенику породице, славе и посете на једном месту. На 22 језика.' },
  { id: 'crkva', label: ['Voždovac Church', 'Вождовачка црква'], en: 'The website of the Voždovac Church in Belgrade: services, church calendar, a parish map and the treasury, in four languages.', sr: 'Сајт Вождовачке цркве у Београду: богослужења, календар, мапа парохија и ризница, на четири језика.' },
  { id: 'packages', label: ['Angular packages', 'Angular пакети'], en: 'Four small npm packages for Angular forms and messages, on signals and without zone.js.', sr: 'Четири мала npm пакета за Angular форме и поруке, на сигналима и без zone.js.' },
];
// The jobs come from Stefan's own LinkedIn profile, read on 30 December 2026.
const job = (id, shape, year, name, role, dates, en, sr, tech) => ({ id, tech, shape, year, job: true, name, role, dates, en: [name, en, `${role[0]}, ${dates[0]}`], sr: [name, sr, `${role[1]}, ${dates[1]}`] });
const senior = ['Senior Frontend Developer', 'Senior frontend програмер'], dev = ['Frontend Developer', 'Frontend програмер'], engineer = ['Frontend Engineer', 'Frontend инжењер'];
export const stops = [
  { id: 'remote', shape: 'remote', en: ['Remote from Serbia', 'I work from Serbia, on Central European time.<span class="deeponly"> Walk on, and every building is a job, from today back to 2012.</span><span class="flat"> Here are my jobs, from today back to 2012.</span>'], sr: ['На даљину из Србије', 'Радим из Србије, по средњоевропском времену.<span class="deeponly"> Настави путем: свака зграда је један посао, од данас па уназад до 2012.</span><span class="flat"> Ово су моји послови, од данас па уназад до 2012.</span>'] },
  job('bmoffice', 'platform', 2025, 'BMOFFICE24', ['Senior Software Engineer', 'Senior софтверски инжењер'], ['since January 2025', 'од јануара 2025.'], 'An Angular platform companies use to run their business. I am its only frontend engineer.', 'Angular платформа за вођење пословања. Ја сам њен једини frontend инжењер.', 'Angular, TypeScript, Nx, NgRx Signals'),
  job('proxify', 'three', 2023, 'Proxify', ['Senior Frontend Engineer', 'Senior frontend инжењер'], ['2023 to 2025', '2023–2025.'], 'Three clients at the same time, each with a different job to do.', 'Три клијента у исто време, сваки са другачијим послом.', 'React, TypeScript, DevExtreme'),
  job('flix', 'cinema', 2022, 'FlixForge', senior, ['2022 to 2023', '2022–2023.'], 'One streaming service on the web, smart TVs and phones.', 'Један стриминг сервис на вебу, паметним телевизорима и телефонима.', 'AngularJS, React, webOS, Tizen'),
  job('insight', 'word', 2021, 'insightsoftware', senior, ['2021 to 2024', '2021–2024.'], 'A desktop product that had to move to the web.', 'Десктоп производ који је требало пребацити на веб.'),
  job('htec', 'solar', 2021, 'HTEC Group', engineer, ['2021 to 2022', '2021–2022.'], 'A marketplace and tracking platform for solar energy.', 'Платформа за трговину и праћење у соларној енергији.', 'React, Angular'),
  job('oddity', 'boutique', 2019, 'oddity', engineer, ['2019 to 2021', '2019–2021.'], 'Client sites for brands in cosmetics, pharmacy and cars.', 'Сајтови за клијенте из козметике, апотекарства и ауто-индустрије.', 'React'),
  job('studio', 'shop', 2017, 'Studio1098', ['Senior Web Developer', 'Senior веб програмер'], ['2017 to 2018', '2017–2018.'], 'A Magento online shop, working one-on-one with its owner.', 'Magento онлајн продавница, у директном раду са власником.', 'Magento 1'),
  job('sentinel', 'london', 2015, 'Sentinel Software', dev, ['2015 to 2017', '2015–2017.'], 'Several products for a UK company, mostly in AngularJS.', 'Више производа за компанију из Велике Британије, углавном у AngularJS-у.', 'AngularJS'),
  job('gecko', 'bank', 2014, 'Gecko Solutions', dev, ['2014', '2014.'], 'Web interfaces for online banking.', 'Веб интерфејси за електронско банкарство.', 'AngularJS, jQuery'),
  job('propulsion', 'rocket', 2013, 'Propulsion Apps', dev, ['2013', '2013.'], 'Business tools and websites, in a small team.', 'Пословни алати и сајтови, у малом тиму.', 'Zend Framework, WordPress, jQuery'),
  { id: 'cofa', shape: 'webshop', job: true, en: ['Cofa Media', 'E-commerce websites, back in 2012.<span class="deeponly"> This is the oldest building on the road.</span>', '2012'], sr: ['Cofa Media', 'E-commerce сајтови, још 2012. године.<span class="deeponly"> Ово је најстарија зграда на путу.</span>', '2012.'], year: 2012 },
  { id: 'post', shape: 'post', en: ['<span class="deeponly">The post office</span><span class="flat">Say hello</span>', '<span class="deeponly">The road ends here, and the conversation can start. </span>Send me a message on LinkedIn.'], sr: ['<span class="deeponly">Пошта</span><span class="flat">Јави се</span>', '<span class="deeponly">Овде се пут завршава, а разговор може да почне. </span>Пошаљи ми поруку на LinkedIn-у.'] },
];
export const stories = {
  work: { en: ['Work', 'The laptop shows a real ng-checkup score. I can run the same check on your Angular app, for free.'], sr: ['Посао', 'На лаптопу је прави ng-checkup резултат. Исти преглед могу бесплатно да урадим и за твоју Angular апликацију.'] },
  music: { en: ['Music', 'I love to sing and I play guitar. Press play and watch the village join in.'], sr: ['Музика', 'Волим да певам и свирам гитару. Пусти музику и гледај како се село придружује.'] },
  family: { en: ['Family', 'A wife and two boys. The washing line is an accurate count.'], sr: ['Породица', 'Жена и два дечака. Конопац за веш је тачан попис.'] },
  dog: { en: ['The dog', 'Reviews nothing, approves everything.'], sr: ['Пас', 'Ништа не прегледа, све одобрава.'] },
  faith: { en: ['Faith', 'I am an Orthodox Christian and a chanter at the Church of St. Nektarios. Before that I chanted at the Voždovac church, where I learned it with the help of Father Aleksandar.'], sr: ['Вера', 'Православни сам хришћанин и појац у цркви Светог Нектарија. Пре тога сам појао у Вождовачкој цркви, где сам појање и учио, уз помоћ оца Александра.'] },
  basketball: { en: ['Basketball', 'I love this game. The ball here never stops bouncing.'], sr: ['Кошарка', 'Волим ову игру. Лопта овде никад не престаје да скаче.'] },
  fantasy: { en: ['Fantasy football', 'I play Fantasy Premier League, unsuccessfully. Notice where the ball is.'], sr: ['Фантази', 'Играм Fantasy Premier League, неуспешно. Обрати пажњу где је лопта.'] },
  gym: { en: ['Weights', 'I used to lift. These days I lift Angular versions.'], sr: ['Тегови', 'Некад сам дизао тегове. Сада дижем верзије Angular-а.'] },
  village: { en: ['Village', 'I have lived in a village. Here you learn to look after things before they break, and that works for code too.'], sr: ['Село', 'Живео сам на селу. Ту научиш да о стварима бринеш пре него што се покваре, а то важи и за код.'] },
};

// What a repository's own card adds to its story: links, a real screenshot for the text version, the stack.
const gh = n => ['GitHub', 'https://github.com/stefankuburovic/' + n];
export const extras = {
  'ng-checkup': { cmd: 'npx ng-checkup-cli', links: [gh('ng-checkup'), ['npm', 'https://www.npmjs.com/package/ng-checkup-cli'], [['Example report', 'Пример извештаја'], 'https://stefankuburovic.github.io/ng-checkup/example.html']], img: 'report.jpg' },
  plugins: { links: [['VS Code', 'https://marketplace.visualstudio.com/items?itemName=stefankuburovic.ng-checkup-vscode'], ['Chrome', 'https://chromewebstore.google.com/detail/ng-checkup/lkhkfilggifmaojbchomekpphldfobfj'], ['WebStorm', 'https://github.com/stefankuburovic/ng-checkup-jetbrains'], ['GitHub Action', 'https://github.com/marketplace/actions/ng-checkup']], img: 'history.jpg' },
  parohija: { tech: 'React Native, Next.js, NestJS, PostgreSQL', links: [], img: 'parohija-sr.jpg' },
  crkva: { tech: 'React, NestJS, MySQL', links: [['vozdovackacrkva.rs', 'https://vozdovackacrkva.rs']], img: 'crkva.jpg' },
  packages: { links: [[['Toast demo', 'Toast демо'], 'https://stefankuburovic.github.io/ng-toast/'], ['ng-signal-toast', 'https://www.npmjs.com/package/ng-signal-toast'], ['ng-signal-select', 'https://www.npmjs.com/package/ng-signal-select'], ['ng-number-field', 'https://www.npmjs.com/package/ng-number-field'], ['ng-phone-input', 'https://www.npmjs.com/package/ng-phone-input']], img: 'toast.jpg' },
};
