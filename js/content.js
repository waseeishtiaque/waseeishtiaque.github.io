// Everything the website says lives in this one file.
// To change a word on the site, change it here. The 3D code reads from this.

export const person = {
  name: 'Ishtiaque Rahman Wasee',
  shortName: 'Wasee',
  line: 'I turn messy numbers into tools people can use.',
  intro:
    "I'm a final-year student at Tokyo International University. " +
    'I like working with data about money: payments, spending, stock prices. ' +
    'I build things with Python, SQL and Power BI, and I graduate in August 2027.',
  location: 'Based in Tokyo, Japan',
};

export const story = {
  title: 'A bit about me',
  text: [
    'I grew up in Bangladesh and came to Tokyo in 2023 to study. ' +
      'Most of what I build is about money: how people pay, spend, invest and send money home.',
    'At home I did debate for years. I was shy at first and not fluent. ' +
      'It taught me to stand up, explain something clearly and take questions. ' +
      'I still use that every day, in class, at work and in the projects below.',
  ],
};

export const education = {
  school: 'Tokyo International University',
  degree: 'BSc, Digital Business and Innovation',
  faculty: 'Faculty of Economics',
  dates: 'September 2023 to August 2027',
  status: 'Final year',
  courses: ['Python', 'R', 'Statistics', 'Economics', 'Cybersecurity', 'Computer networking', 'Data Science'],
};

// Each project gets its own page. "sculpture" picks the 3D shape made of cubes.
export const projects = [
  {
    id: 'thesis',
    title: 'Thesis: mobile money and remittance',
    sculpture: 'wave',
    status: 'Almost done',
    highlight: 'Abstract accepted at ISRC 2026, the International Student Research Conference at the University of Dhaka (Business, Law and Global Affairs track).',
    short: 'Does mobile money bring more remittance into official channels in Bangladesh?',
    tools: ['R', 'Time-series analysis', 'ARDL (autoregressive distributed lag) model', 'Collecting data from official sources', 'Research writing'],
    about:
      'Millions of Bangladeshis work abroad and send money home. ' +
      'Many papers say mobile money helps that money come through official channels, ' +
      'but they assume it instead of testing it. So I tested it.',
    points: [
      'Built a monthly dataset from December 2018 to July 2025 using Bangladesh Bank publications: remittance, mobile money use, inflation, exchange rate and the number of people going abroad for work.',
      'Used an ARDL (autoregressive distributed lag) model in R. The bounds test confirmed a long-run relationship.',
      'In the long run, 1% more mobile money activity goes with about 0.3% more formal remittance.',
      'The model passed its checks for autocorrelation, heteroskedasticity and stability.',
    ],
    images: [],
    links: [],
  },
  {
    id: 'mfs',
    title: 'Mobile payments analytics',
    sculpture: 'bars',
    short: 'Growth, retention and fraud checks for a mobile money service.',
    tools: ['Python', 'pandas', 'Power BI', 'DAX', 'Excel', 'Streamlit'],
    about:
      'Mobile money services like bKash are how most people in Bangladesh pay. ' +
      'Real transaction data is private, so I wrote a Python script that makes realistic data: ' +
      'about 52,000 transactions from 3,000 users over 18 months, with payday spikes, ' +
      'Friday weekends and users who leave and come back.',
    points: [
      'Built a Power BI model with a proper date table and DAX measures for volume, success rate, month-on-month growth and cohort retention.',
      'Hid 50 fraud users in the data, then wrote rules to find them without looking at the answers first. Three rules caught 30 of the 50. Adding a fourth rule for money that comes in and goes straight out caught 42.',
      'Made an Excel model of profit per transaction using bKash’s published cash-out fee, and found my first version overstated revenue about six times. I wrote down the mistake and the fix.',
      'Put the fraud rules on a live web page where you can switch them on and off.',
    ],
    images: [
      { src: 'images/mfs-dashboard.jpg', alt: 'Power BI dashboard with volume, users and success rate' },
      { src: 'images/mfs-retention.jpg', alt: 'Cohort retention table, months since joining across the top' },
    ],
    links: [
      { label: 'Code on GitHub', url: 'https://github.com/waseeishtiaque/mfs-payments-analytics' },
      { label: 'Try the live app', url: 'https://wasee-fraud-check.streamlit.app/' },
    ],
  },
  {
    id: 'stocks',
    title: 'Interactive stock tracker',
    sculpture: 'line',
    short: 'Pick any stocks and any year, and see return and risk.',
    tools: ['Python', 'pandas', 'yfinance', 'matplotlib', 'Streamlit'],
    about:
      'I first did this as a fixed notebook for Apple, Microsoft and JPMorgan in 2024. ' +
      'In that year JPMorgan returned 42.4%, Microsoft moved the least, ' +
      'and JPMorgan and Apple barely moved together. Then I turned it into an app ' +
      'so anyone can type their own tickers and pick a year.',
    points: [
      'Downloads prices from Yahoo Finance when you ask for them.',
      'Shows prices, growth from a base of 100, daily returns and 30-day volatility.',
      'Builds a correlation table, so you can see which stocks move together.',
      'Ends with a short summary for each stock: total return, best day and worst day.',
    ],
    images: [],
    links: [
      { label: 'App code on GitHub', url: 'https://github.com/waseeishtiaque/interactive-stock-tracker' },
      { label: 'First notebook version', url: 'https://github.com/waseeishtiaque/stock-price-tracker' },
    ],
  },
  {
    id: 'bank',
    title: 'Bank transaction analyzer',
    sculpture: 'table',
    short: 'SQL questions about where a year of spending went.',
    tools: ['SQL', 'SQLite', 'DB Browser for SQLite'],
    about:
      'My first SQL project. I loaded a set of bank transactions into SQLite ' +
      'and asked it plain questions: where does the money go, which month cost the most, ' +
      'which shop got the most visits.',
    points: [
      'Shopping was 46.8% of all spending.',
      'March 2024 was the most expensive month, and Sunday the most expensive day.',
      'Amazon Japan was the top shop, by money and by visits.',
      'Used GROUP BY, ORDER BY, SUM, AVG and date functions to get there.',
    ],
    images: [{ src: 'images/bank-categories.jpg', alt: 'SQL result: spending by category' }],
    links: [{ label: 'Code on GitHub', url: 'https://github.com/waseeishtiaque/Bank-Transaction-Analyzer' }],
  },
  {
    id: 'football',
    title: 'Footballer market value',
    sculpture: 'scatter',
    status: 'In progress',
    short: 'Using machine learning to find players who cost less than they should.',
    tools: ['Python', 'scikit-learn', 'Google Colab'],
    about:
      'A team project for my Data Science and AI course. We use Transfermarkt data ' +
      'to predict what a player should be worth, then look for players whose real price ' +
      'is far below that.',
    points: [
      'Comparing linear regression, decision trees and other models we learned in class.',
      'Ends with a presentation and a viva.',
    ],
    images: [],
    links: [],
  },
];

// Smaller things, shown as a short list under the projects.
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
    text: 'Built with HTML, CSS, JavaScript, Three.js and GSAP. No tracking, no cookies.',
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
    points: ['Ran the money side of the startup, working with its data and analysis.'],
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
  { title: 'Semi-finalist, HSBC Business Case Competition', date: 'August 2025' },
  { title: 'Special Mention, Impact Hub business pitch competition, Tokyo', date: 'June 2026' },
  { title: 'Research abstract accepted, ISRC 2026, University of Dhaka', date: '2026' },
  { title: 'National high school debate champion, with Habiganj Debating Society', date: 'December 2021' },
  { title: 'Hosted cultural and academic event'},
];

export const skills = {
  'Data and code': ['Python (pandas, numpy)', 'SQL (SQLite)', 'R', 'Streamlit', 'Git and GitHub'],
  'Analysis tools': ['Power BI and DAX', 'Excel', 'Jupyter and Google Colab'],
  'Web': ['HTML, CSS and JavaScript', 'Three.js'],
  'Systems': ['Linux', 'Docker basics'],
};

export const languages = [
  { name: 'Bengali', level: 'Native' },
  { name: 'English', level: 'Fluent (IELTS 7.5)' },
  { name: 'Hindi', level: 'Fluent' },
  { name: 'Japanese', level: 'Basic, still learning' },
];

export const certificates = [
  { title: 'IELTS 7.5', date: 'August 2022' },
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
