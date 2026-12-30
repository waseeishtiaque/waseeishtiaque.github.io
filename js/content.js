// Everything the website says lives in this one file.
// To change a word on any page, change it here and refresh.

export const person = {
  name: 'Ishtiaque Rahman Wasee',
  shortName: 'Wasee',
  headline: ['Learn it fast.', 'Ship it right.'],
  intro: 'Final-year student in Tokyo, building software, data tools and products.',
  location: 'Based in Tokyo, Japan',
  graduation: 'Graduating August 2027',
};

export const story = {
  title: 'A bit about me',
  text: [
    'I grew up in Bangladesh and came to Tokyo in 2023 to study. ' +
      'Most of what I build is about money: how people pay, spend, invest and send money home.',
    'At home I did debate for years. I was shy at first and not fluent. ' +
      'It taught me to stand up, explain something clearly and take questions. ' +
      'I still use that every day, in class, at work and in my projects.',
  ],
};

export const education = {
  school: 'Tokyo International University',
  degree: 'BSc, Digital Business and Innovation',
  faculty: 'Faculty of Economics',
  dates: 'September 2023 to August 2027',
  status: 'Final year',
  courses: ['Python', 'R', 'Statistics', 'Economics', 'Cybersecurity', 'Computer networking', 'Data Science', 'Blockchain'],
};

// One page per project, at /projects/<id>/
// "object" picks the 3D object on that page: tower, phone, subnet, candles, card or ball.
export const projects = [
  {
    id: 'thesis',
    title: 'Thesis: mobile money and remittance',
    object: 'tower',
    status: 'Almost done',
    question: 'Does mobile money bring remittance home the official way?',
    highlight: 'Abstract accepted at ISRC 2026, the International Student Research Conference at the University of Dhaka (Business, Law and Global Affairs track).',
    short: 'Does mobile money bring more remittance into official channels in Bangladesh?',
    tools: ['R', 'Time-series analysis', 'ARDL (autoregressive distributed lag) model', 'Collecting data from official sources', 'Research writing'],
    about:
      'Millions of Bangladeshis work abroad and send money home. ' +
      'Many papers say mobile money helps that money come through official channels, ' +
      'but they assume it instead of testing it. So I tested it.',
    meta: [['Type', 'Undergraduate thesis'], ['Tools', 'R, ARDL model'], ['Data', 'Bangladesh Bank'], ['Period', 'Dec 2018 to Jul 2025']],
    stats: [
      ['80', 'months of data, built from official publications'],
      ['+0.3%', 'formal remittance for every 1% more mobile money activity, in the long run', true],
      ['3 of 3', 'model checks passed: autocorrelation, heteroskedasticity, stability'],
    ],
    points: [
      'Collected monthly remittance and mobile money data from Bangladesh Bank publications.',
      'Added inflation, the exchange rate and the number of people going abroad for work.',
      'Tested for a long-run relationship with the bounds test.',
      'Built an ARDL (autoregressive distributed lag) model in R.',
      'Checked the model for autocorrelation, heteroskedasticity and stability before trusting the result.',
    ],
    found: 'A positive long-run link: when mobile money activity grows, formal remittance grows with it. It is a link, not proof that one causes the other.',
    chart: 'twoLines',
    images: [],
    links: [],
  },
  {
    id: 'payments',
    title: 'Mobile payments analytics',
    object: 'phone',
    question: 'What does a mobile money service look like from the inside?',
    short: 'Growth, retention and fraud checks for a mobile money service.',
    tools: ['Python', 'pandas', 'Power BI', 'DAX', 'Excel', 'Streamlit'],
    about:
      'Mobile money services like bKash are how most people in Bangladesh pay. ' +
      'Real transaction data is private, so I wrote a Python script that makes realistic data: ' +
      'about 52,000 transactions from 3,000 users over 18 months, with payday spikes, ' +
      'Friday weekends and users who leave and come back.',
    meta: [['Type', 'Personal project'], ['Tools', 'Python, Power BI, Excel'], ['Data', 'Made in Python'], ['Live', 'Streamlit web app']],
    stats: [
      ['52,000', 'transactions from about 3,000 users over 18 months'],
      ['42 of 50', 'hidden fraud users caught with four simple rules', true],
      ['6x', 'how much my first profit model overstated revenue, before I fixed it'],
    ],
    points: [
      'Built a Power BI model with a proper date table and DAX measures for volume, success rate, month-on-month growth and cohort retention.',
      'Hid 50 fraud users in the data, then wrote rules to find them without looking at the answers first. Three rules caught 30 of the 50. Adding a fourth rule for money that comes in and goes straight out caught 42.',
      'Made an Excel model of profit per transaction using bKash’s published cash-out fee, and found my first version overstated revenue about six times. I wrote down the mistake and the fix.',
      'Put the fraud rules on a live web page where you can switch them on and off.',
    ],
    found: 'Simple rules catch a lot, but they also flag honest people: the same rules flagged 29 honest users. The next step is cutting those false alarms without missing fraud.',
    images: [
      { src: '/images/mfs-dashboard.jpg', alt: 'Power BI dashboard with volume, users and success rate' },
      { src: '/images/mfs-retention.jpg', alt: 'Cohort retention table, months since joining across the top' },
    ],
    links: [
      { label: 'Code on GitHub', url: 'https://github.com/waseeishtiaque/mfs-payments-analytics' },
      { label: 'Try the live app', url: 'https://wasee-fraud-check.streamlit.app/' },
    ],
  },
  {
    id: 'subnet',
    title: 'Subnet calculator',
    object: 'subnet',
    question: 'Which addresses belong to the same network?',
    short: 'A C++ command-line tool that works out a whole IPv4 network from one address.',
    tools: ['C++17', 'Bit operations', 'IPv4 networking', 'Command line'],
    about:
      'I built this mainly to explore C++ and to understand networking and IP addresses from my computer networking class. ' +
      'Type an address with a prefix, like 192.168.1.77/26, and it works out the network around it. ' +
      'Then type a second address, and it tells you if both are in the same network.',
    meta: [['Type', 'Personal practice project'], ['Language', 'C++17'], ['Topic', 'IPv4 subnets'], ['Runs in', 'Command line']],
    stats: [
      ['6', 'details from one address: mask, network, broadcast, first and last usable address, device count'],
      ['/0 to /32', 'every prefix works, including the special /31 and /32 cases', true],
      ['2', 'bit operations do the main work: AND for the network, OR for the broadcast'],
    ],
    points: [
      'readIp reads the address and checks it has four parts from 0 to 255, with nothing extra.',
      'joinParts turns the four parts into one 32-bit number.',
      'A Subnet class finds the network with bit operations: network = ip & mask, broadcast = network | ~mask.',
      'Handles the edge cases: /0 (C++ can’t shift by 32), and /31 and /32, where every address can be used.',
      'Wrong input gives a clear message instead of a crash.',
    ],
    found: 'Once an address is a single 32-bit number, subnetting is just bit maths. Most of the work was in checking the input and getting the edge cases right.',
    calculator: true,
    images: [],
    links: [{ label: 'Code on GitHub', url: 'https://github.com/waseeishtiaque/subnet-calculator' }],
  },
  {
    id: 'stocks',
    title: 'Interactive stock tracker',
    object: 'candles',
    question: 'Which stocks moved together, and which were risky?',
    short: 'Pick any stocks and any year, and see return and risk.',
    tools: ['Python', 'pandas', 'yfinance', 'matplotlib', 'Streamlit'],
    about:
      'I first did this as a fixed notebook for Apple, Microsoft and JPMorgan in 2024. ' +
      'In that year JPMorgan returned 42.4%, Microsoft moved the least, ' +
      'and JPMorgan and Apple barely moved together. Then I turned it into an app ' +
      'so anyone can type their own tickers and pick a year.',
    meta: [['Type', 'Personal project'], ['Tools', 'Python, Streamlit'], ['Data', 'Yahoo Finance'], ['Versions', 'Notebook, then app']],
    stats: [
      ['42.4%', 'JPMorgan’s return in 2024, the best of the three', true],
      ['30-day', 'volatility, to show how risky each stock was'],
      ['Any', 'tickers and any year in the app version'],
    ],
    points: [
      'Downloads prices from Yahoo Finance when you ask for them.',
      'Shows prices, growth from a base of 100, daily returns and 30-day volatility.',
      'Builds a correlation table, so you can see which stocks move together.',
      'Ends with a short summary for each stock: total return, best day and worst day.',
    ],
    found: 'In 2024, JPMorgan returned the most, Microsoft moved the least, and JPMorgan and Apple barely moved together.',
    images: [],
    links: [
      { label: 'App code on GitHub', url: 'https://github.com/waseeishtiaque/interactive-stock-tracker' },
      { label: 'First notebook version', url: 'https://github.com/waseeishtiaque/stock-price-tracker' },
    ],
  },
  {
    id: 'bank',
    title: 'Bank transaction analyzer',
    object: 'card',
    question: 'Where did the money actually go?',
    short: 'SQL questions about where the spending went.',
    tools: ['SQL', 'SQLite', 'DB Browser for SQLite'],
    about:
      'My first SQL project. I loaded a set of bank transactions into SQLite ' +
      'and asked it plain questions: where does the money go, which month cost the most, ' +
      'which shop got the most visits.',
    meta: [['Type', 'Personal project'], ['Tools', 'SQL, SQLite'], ['Data', 'Bank transactions'], ['First', 'My first SQL project']],
    stats: [
      ['46.8%', 'of all spending went on shopping', true],
      ['March', '2024 was the most expensive month'],
      ['Sunday', 'was the most expensive day of the week'],
    ],
    points: [
      'Loaded the transactions into a SQLite database.',
      'Grouped spending by category, month, day of the week and shop.',
      'Used GROUP BY, ORDER BY, SUM, AVG and date functions to get the answers.',
      'Checked the results in DB Browser for SQLite.',
    ],
    found: 'Shopping was almost half of all spending, and Amazon Japan was the top shop, by money and by visits.',
    images: [{ src: '/images/bank-categories.jpg', alt: 'SQL result: spending by category' }],
    links: [{ label: 'Code on GitHub', url: 'https://github.com/waseeishtiaque/Bank-Transaction-Analyzer' }],
  },
  {
    id: 'football',
    title: 'Footballer market value',
    object: 'ball',
    question: 'Which players cost less than they should?',
    short: 'Machine learning to find players who cost less than they should.',
    tools: ['Python', 'pandas', 'scikit-learn', 'Google Colab'],
    about:
      'A team project for my Data Science and AI course. We used Transfermarkt data ' +
      'to predict what a player should be worth, then looked for players whose real price ' +
      'is far below that.',
    meta: [['Type', 'Team course project'], ['Tools', 'Python, scikit-learn'], ['Data', 'Transfermarkt'], ['Players', '1,482']],
    stats: [
      ['1,482', 'players, split 80% for training and 20% for testing'],
      ['0.72', 'R² for the best model (SVR) on players it had never seen', true],
      ['€8.6m', 'average error, against €14.9m for a simple guess'],
    ],
    points: [
      'Cleaned Transfermarkt data for 1,482 players.',
      'Split it 80/20 into training and test sets.',
      'Compared linear regression, a decision tree and SVR (support vector regression).',
      'Tuned each model with grid search and 5-fold cross-validation.',
    ],
    found: 'SVR was the best, with R² 0.72 and little overfitting. Linear regression came close at 0.70, and the decision tree reached 0.52.',
    images: [],
    links: [],
  },
];

// Smaller things, shown on the Projects page.
export const moreWork = [
  {
    title: 'Cybersecurity course project',
    text: 'Started with almost no knowledge. Learned Linux, Kali and Docker, and built a message encode and decode tool with my group. Got an A.',
  },
  {
    title: '2D game in Unity',
    text: 'A private project for a client. I can’t share details.',
  },
  {
    title: 'This website',
    text: 'Built with HTML, CSS, JavaScript and Three.js. No tracking, no cookies.',
  },
];

export const experience = [
  {
    role: 'ESL Instructor',
    place: 'One Coin English, Tokyo',
    dates: 'September 2024 to now',
    points: [
      'Teach adults, many of them working professionals and business owners.',
      '91% of trial lessons turned into sign-ups.',
      'Helped admit more than 90 students.',
    ],
  },
  {
    role: 'English Teacher',
    place: 'Wings Global Home, Tokyo',
    dates: 'January 2024 to now',
    points: [
      'Teach children, in classes of 15 to 20.',
      '14 Best Teacher awards.',
    ],
  },
  {
    role: 'Financial Manager and Co-founder',
    place: 'Looms Avenue, a fashion startup in Dhaka (remote)',
    dates: 'March 2025 to August 2025',
    points: [
      'Recorded the orders, managed the account and made the financial Excel files.',
      'Built the websites.',
    ],
  },
  {
    role: 'Debate coach',
    place: 'Habiganj Debating Society, Bangladesh (remote)',
    dates: 'Now',
    points: ['Coach my district debate club, where I used to be General Secretary.', 'Also coach younger students from my old school.'],
  },
];

// Club life and school, before university.
export const clubLife = {
  school: 'Dhaka Residential Model College',
  note: 'HSC in Science, 2022. GPA 5.00 out of 5.00.',
  items: [
    'Organizing Secretary of the debate club.',
    'Event Manager of the math club, at the same time.',
    'Debated for the college’s two best teams, RDS 21 and RDS 71.',
  ],
};

export const debateClub = {
  name: 'Habiganj Debating Society',
  items: [
    'Former General Secretary.',
    'Won the national high school debate championship with the club, December 2021.',
    'Now the club’s coach.',
  ],
};

export const university = [
  'Coordinator, Hult Prize at TIU.',
  'Cultural ambassador with Tomonokai.',
];

export const awards = [
  { title: 'Semi-finalist, HSBC Business Case Competition, as team leader of a team of 4', date: 'August 2025' },
  { title: 'Special Mention, Impact Hub business pitch competition, Tokyo', date: 'June 2026' },
  { title: 'Research abstract accepted, ISRC 2026, University of Dhaka', date: '2026' },
  { title: 'National high school debate champion, with Habiganj Debating Society', date: 'December 2021' },
  { title: 'Hosted cultural and academic event' },
];

export const skills = {
  'Programming': ['Python (pandas, NumPy, scikit-learn)', 'SQL (SQLite)', 'R', 'C++', 'Java', 'JavaScript'],
  'Web': ['HTML and CSS', 'Next.js', 'Three.js', 'Streamlit'],
  'Data and tools': ['Power BI and DAX', 'Excel', 'Git and GitHub', 'Jupyter and Google Colab'],
  'Systems': ['Linux', 'Shell script', 'Docker basics', 'Computer networking'],
};

export const languages = [
  { name: 'Bengali', level: 'Native' },
  { name: 'English', level: 'Fluent (IELTS 7.5)' },
  { name: 'Hindi', level: 'Fluent' },
  { name: 'Japanese', level: 'Basic, still learning' },
];

export const certificates = [
  { title: 'IELTS 7.5', date: 'December 2026' },
  { title: 'Full stack development course, University of Helsinki', date: 'Starting soon' },
  { title: 'Microsoft Excel, Simplilearn', date: 'August 2026' },
  { title: 'Business startup course, University of Dhaka and BRAC', date: 'July 2025' },
];

export const hobbies =
  'Outside work I play cricket and football, and sometimes umpire cricket matches. I also cook a lot of South Asian food.';

export const contact = {
  text: 'Looking for a full-time role from 2027. Happy to talk.',
  location: 'Based in Tokyo, Japan',
  links: [
    { label: 'Email', value: 'd12281wasee@gmail.com', url: 'mailto:d12281wasee@gmail.com' },
    { label: 'LinkedIn', value: 'linkedin.com/in/ishtiaquewasee', url: 'https://www.linkedin.com/in/ishtiaquewasee' },
    { label: 'GitHub', value: 'github.com/waseeishtiaque', url: 'https://github.com/waseeishtiaque' },
    { label: 'Facebook', value: 'facebook.com/ishtiaque.wasee', url: 'https://www.facebook.com/ishtiaque.wasee' },
  ],
};

// Projects shown on the Home page
export const featured = ['thesis', 'payments', 'subnet', 'football'];
