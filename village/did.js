// What Stefan did in each place, as a client would want to hear it: [English, Serbian]. Facts only from his LinkedIn, the current site and the README files.
export const did = {
  'li-bmoffice': [
    ['Upgraded the app from Angular 11 to 22, while the team kept shipping features.', 'Надоградио сам апликацију са Angular-а 11 на 22, док је тим и даље објављивао нове функције.'],
    ['Replaced the old NgRx store with signal stores and one shared CRUD store, which removed most of the repeated code.', 'Заменио сам стари NgRx signal store-овима и једним заједничким CRUD store-ом, па је већина поновљеног кода нестала.'],
    ['Removed zone.js and moved the components to standalone.', 'Избацио сам zone.js и пребацио компоненте на standalone.'],
    ['Turned on strict type checks, brought 163 ESLint errors down to 0 and moved 313 test files from Karma to Vitest.', 'Укључио сам строгу проверу типова, свео 163 ESLint грешке на 0 и пребацио 313 тест фајлова са Karma на Vitest.'],
    ['Untangled all 133 circular imports.', 'Распетљао сам сва 133 кружна увоза.'],
    ['Cut the JavaScript of the first load from 3.7 to 3.0 MB.', 'Смањио сам JavaScript при првом учитавању са 3,7 на 3,0 MB.'],
    ['Built automatic checks that stop the code from sliding back on any of this.', 'Направио сам аутоматске провере које не дају да се код врати на старо.'],
    ['I run the releases too, from release candidate to production.', 'Водим и објављивање, од пробне верзије до продукције.'],
  ],
  'li-proxify': [
    ['Built the consolit.nl dashboard from scratch with DevExtreme and connected it to a Delphi backend.', 'Направио сам од нуле dashboard за consolit.nl, са DevExtreme компонентама, и повезао га са Delphi backend-ом.'],
    ['Built the navigation and dropdown menus for a German home-improvement retailer.', 'Направио сам навигацију и падајуће меније за немачки ланац опреме за кућу.'],
    ['Moved publisher.yadore.com from JavaScript to TypeScript, upgraded React to the latest major version and separated data logic from display.', 'Пребацио сам publisher.yadore.com са JavaScript-а на TypeScript, подигао React на најновију главну верзију и одвојио логику од приказа.'],
  ],
  'li-flix': [
    ['Built and maintained the web client for films, series and live channels.', 'Правио сам и одржавао веб клијент за филмове, серије и програм уживо.'],
    ['Built the smart TV apps for webOS and Tizen in React.', 'Правио сам апликације за паметне телевизоре са webOS-ом и Tizen-ом, у React-у.'],
    ['Delivered the mobile app for Android and iOS by wrapping the Angular app.', 'Испоручио сам мобилну апликацију за Android и iOS, од упаковане Angular апликације.'],
  ],
  'li-insight': [
    ['Led the frontend work that moved the core features of an old ASP.NET desktop application to the web.', 'Водио сам frontend део преласка главних функција старе ASP.NET десктоп апликације на веб.'],
    ['Designed and built an add-in that lets people use the product inside Microsoft Word.', 'Осмислио сам и направио додатак кроз који се производ користи директно у Microsoft Word-у.'],
  ],
  'li-htec': [
    ['Built features for buying and selling components, creating solar plants, tracking them and analysing their data.', 'Правио сам функције за куповину и продају компоненти, креирање соларних електрана, њихово праћење и аналитику.'],
    ['Built and maintained the component library shared by all the apps of the platform.', 'Направио сам и одржавао библиотеку компоненти коју деле апликације на платформи.'],
    ['Worked out solutions with the architect and designers, and demoed finished features to stakeholders.', 'Решења сам договарао са архитектом и дизајнерима, а готове функције представљао пословној страни.'],
  ],
  'li-oddity': [
    ['Built marketing sites and product pages in React, often as the only frontend developer.', 'Правио сам промотивне сајтове и странице производа у React-у, често као једини frontend програмер.'],
    ['Added PriceSpider store locators to pharmacy and cosmetics shops, so visitors find where to buy.', 'Уградио сам PriceSpider проналазаче продавница на сајтове апотека и козметике, да купац нађе где да купи.'],
    ['Built a repair-shop finder for the regional site of a car brand.', 'Направио сам претрагу сервиса за регионални сајт једног ауто-бренда.'],
  ],
  'li-studio': [
    ['Turned the owner’s requests directly into working features of the shop.', 'Захтеве власника претварао сам директно у функције продавнице.'],
    ['Maintained and extended the existing Magento 1 store.', 'Одржавао сам и проширивао постојећу Magento 1 продавницу.'],
  ],
  'li-sentinel': [
    ['Built a cartoon streaming platform for children in AngularJS.', 'Направио сам платформу за гледање цртаних филмова за децу, у AngularJS-у.'],
    ['Worked on Collaborazon, a platform for managing files and working in teams.', 'Радио сам на Collaborazon-у, платформи за управљање фајловима и тимски рад.'],
    ['Built features for a UK office-rental platform, together with the backend team.', 'Правио сам функције за британску платформу за изнајмљивање канцеларија, заједно са backend тимом.'],
  ],
  'li-gecko': [
    ['Built interface features for e-banking platforms delivered to clients.', 'Правио сам делове интерфејса за платформе електронског банкарства које су ишле клијентима.'],
    ['Worked in the internal team that developed the company’s own e-banking products.', 'Радио сам и у интерном тиму који је развијао сопствене производе за електронско банкарство.'],
  ],
  'li-propulsion': [
    ['Built an admin dashboard in Zend Framework that grew into an online invoicing system.', 'Направио сам админ панел у Zend Framework-у који је израстао у онлајн систем за фактурисање.'],
    ['Built WordPress themes from HTML, CSS and jQuery.', 'Правио сам WordPress теме у HTML-у, CSS-у и jQuery-ју.'],
  ],
  'gh-ng-checkup': [
    ['Grades twelve areas, from the Angular version to security and bundle size, and names the files behind every finding.', 'Оцењује дванаест области, од верзије Angular-а до безбедности и величине апликације, и уз сваки налаз наводи фајлове.'],
    ['Writes an upgrade plan, one major version at a time.', 'Прави план надоградње, једну по једну главну верзију.'],
    ['Stops a pull request that makes the code worse, on GitHub and GitLab.', 'Зауставља измену која погоршава код, на GitHub-у и GitLab-у.'],
    ['Only reads the code and never changes it.', 'Само чита код и никад га не мења.'],
  ],
  'gh-parohija': [
    ['Families with their slavas, addresses and phone numbers. Visits are created from the slava by themselves.', 'Породице са славама, адресама и телефонима. Посете се саме праве према слави.'],
    ['Scheduling, search and filters for visits, with a separate list for Easter.', 'Заказивање, претрага и филтери за посете, са посебним списком за Васкрс.'],
    ['Text messages to one or many families, from templates, with a history.', 'SMS једној или више породица, из шаблона, са историјом слања.'],
    ['Works without internet and syncs later.', 'Ради и без интернета, па се касније усклади.'],
  ],
  'gh-crkva': [
    ['An admin where the parish edits services, news, the calendar and the map without a programmer.', 'Админ део у коме парохија сама уређује богослужења, вести, календар и мапу, без програмера.'],
    ['Search that shows on a map which parish a street belongs to.', 'Претрага која на мапи показује којој парохији улица припада.'],
    ['A church calendar for the current year and five years ahead.', 'Црквени календар за текућу и још пет година унапред.'],
    ['Ready-made pages for fast loading, and browser tests on every change.', 'Унапред припремљене странице за брзо учитавање и тестови у прегледачу при свакој измени.'],
  ],
  'gh-plugins': [
    ['VS Code: marks every finding at its line, explains the fix, and checks again after each save.', 'VS Code: сваки налаз обележава на његовој линији, објашњава поправку и проверава поново после сваког чувања.'],
    ['Chrome: shows which Angular a site runs, whether it still gets support, and how much JavaScript it loads.', 'Chrome: показује на ком Angular-у сајт ради, да ли још има подршку и колико JavaScript-а учитава.'],
    ['WebStorm: a panel with the score and all findings, by area or by file.', 'WebStorm: панел са оценом и свим налазима, по области или по фајлу.'],
    ['GitHub Action: fails a pull request that makes the numbers worse.', 'GitHub Action: обара pull request који погоршава бројке.'],
  ],
  'gh-packages': [
    ['ng-signal-toast: messages that replace the archived ngx-toastr. Moving over is mostly a rename. About 5 kB.', 'ng-signal-toast: поруке које замењују архивирани ngx-toastr. Прелазак је углавном промена имена. Око 5 kB.'],
    ['ng-signal-select: a select with search, for projects moving off ng-select. About 8 kB.', 'ng-signal-select: select са претрагом, за пројекте који прелазе са ng-select-а. Око 8 kB.'],
    ['ng-number-field: shows 1.234,50 € while the form gets 1234.5. 2.7 kB.', 'ng-number-field: приказује 1.234,50 €, а форма добија 1234.5. 2,7 kB.'],
    ['ng-phone-input: recognises the country, checks the number and stores it in international format.', 'ng-phone-input: препознаје земљу, проверава број и чува га у међународном формату.'],
  ],
};
