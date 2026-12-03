// Sample data shown by the dashboard until the backend API is connected.
// It models the open-source Java library "jsoup" so the demo looks realistic.
// Later, all of this will come from the Spring Boot REST API.

export const repository = {
  name: 'jhy/jsoup',
  url: 'https://github.com/jhy/jsoup',
  branch: 'master',
  language: 'Java 21 · Maven',
  classes: 14,
  testClasses: 11,
  totalTests: 1077,
  fullSuiteSeconds: 1120, // 18 min 40 s for the full test suite
  lastScan: '3 Dec 2026, 6:42 PM',
}

// ---------- Dependency graph ----------
// Each source class lists the classes it depends on (imports / extends / fields / calls).
export const classDependencies: Record<string, string[]> = {
  CharacterReader: [],
  Attributes: [],
  Safelist: [],
  Tokeniser: ['CharacterReader'],
  Node: ['Attributes'],
  Element: ['Node', 'Attributes'],
  Document: ['Element'],
  Evaluator: ['Element'],
  HtmlTreeBuilder: ['Tokeniser', 'Element', 'Document'],
  QueryParser: ['Evaluator'],
  Cleaner: ['Safelist', 'Document', 'Element'],
  Parser: ['HtmlTreeBuilder'],
  Selector: ['QueryParser', 'Evaluator', 'Element'],
  HttpConnection: ['Parser', 'Document'],
}

// Each test class, the class it tests, and how many test methods it has.
export const testClasses: { name: string; covers: string[]; tests: number }[] = [
  { name: 'CharacterReaderTest', covers: ['CharacterReader'], tests: 52 },
  { name: 'TokeniserTest', covers: ['Tokeniser'], tests: 48 },
  { name: 'HtmlParserTest', covers: ['Parser'], tests: 214 },
  { name: 'AttributesTest', covers: ['Attributes'], tests: 37 },
  { name: 'ElementTest', covers: ['Element'], tests: 268 },
  { name: 'DocumentTest', covers: ['Document'], tests: 81 },
  { name: 'SelectorTest', covers: ['Selector'], tests: 156 },
  { name: 'QueryParserTest', covers: ['QueryParser'], tests: 29 },
  { name: 'CleanerTest', covers: ['Cleaner'], tests: 74 },
  { name: 'HttpConnectionTest', covers: ['HttpConnection'], tests: 96 },
  { name: 'SafelistTest', covers: ['Safelist'], tests: 22 },
]

// ---------- Pull requests ----------
export type TestStatus = 'passed' | 'failed' | 'flaky' | 'skipped'

export interface RankedTest {
  name: string
  testClass: string
  risk: number // 0–1, from the ML Risk Ranker
  status: TestStatus
  durationMs: number
  path: string[] // why it was selected (graph path)
}

export interface PullRequest {
  id: number
  title: string
  author: string
  branch: string
  opened: string
  changedFiles: { file: string; added: number; removed: number }[]
  changedClasses: string[]
  status: 'passed' | 'failed' | 'running'
  fullRun: boolean
  testsRun: number
  timeSeconds: number
  tests: RankedTest[]
  aiExplanation?: {
    test: string
    summary: string
    rootCause: string
    suggestion: string
    location: string
    confidence: number
  }
}

export const pullRequests: PullRequest[] = [
  {
    id: 2187,
    title: 'Handle unclosed <template> tags in Tokeniser',
    author: 'mehveenfatima',
    branch: 'fix/template-tokeniser',
    opened: '2 hours ago',
    changedFiles: [{ file: 'src/main/java/org/jsoup/parser/Tokeniser.java', added: 18, removed: 6 }],
    changedClasses: ['Tokeniser'],
    status: 'failed',
    fullRun: false,
    testsRun: 358,
    timeSeconds: 372,
    tests: [
      { name: 'handlesUnclosedTemplateTag', testClass: 'TokeniserTest', risk: 0.94, status: 'failed', durationMs: 41, path: ['Tokeniser', 'TokeniserTest'] },
      { name: 'parsesNestedTemplates', testClass: 'HtmlParserTest', risk: 0.88, status: 'passed', durationMs: 63, path: ['Tokeniser', 'HtmlTreeBuilder', 'Parser', 'HtmlParserTest'] },
      { name: 'readsCharacterReferences', testClass: 'TokeniserTest', risk: 0.71, status: 'passed', durationMs: 22, path: ['Tokeniser', 'TokeniserTest'] },
      { name: 'handlesInvalidStartTags', testClass: 'HtmlParserTest', risk: 0.66, status: 'passed', durationMs: 35, path: ['Tokeniser', 'HtmlTreeBuilder', 'Parser', 'HtmlParserTest'] },
      { name: 'parsesBodyFragment', testClass: 'HtmlParserTest', risk: 0.52, status: 'passed', durationMs: 28, path: ['Tokeniser', 'HtmlTreeBuilder', 'Parser', 'HtmlParserTest'] },
      { name: 'fetchesAndParsesPage', testClass: 'HttpConnectionTest', risk: 0.31, status: 'passed', durationMs: 410, path: ['Tokeniser', 'HtmlTreeBuilder', 'Parser', 'HttpConnection', 'HttpConnectionTest'] },
      { name: 'handlesSlowResponse', testClass: 'HttpConnectionTest', risk: 0.12, status: 'flaky', durationMs: 2100, path: ['Tokeniser', 'HtmlTreeBuilder', 'Parser', 'HttpConnection', 'HttpConnectionTest'] },
    ],
    aiExplanation: {
      test: 'TokeniserTest.handlesUnclosedTemplateTag',
      summary: 'The new end-of-file check in Tokeniser returns before the pending <template> tag is emitted, so the token is lost.',
      rootCause: 'In Tokeniser.java (line 142) the new `if (reader.isEmpty()) return;` runs before `emitTagPending()`. When the input ends inside <template>, the tag is never emitted and the test receives 0 tokens instead of 1.',
      suggestion: 'Call emitTagPending() before the early return, or move the end-of-file check after it.',
      location: 'Tokeniser.java : line 142',
      confidence: 0.91,
    },
  },
  {
    id: 2186,
    title: 'Add :has() support to CSS Selector',
    author: 'arjun-dev',
    branch: 'feature/has-selector',
    opened: '5 hours ago',
    changedFiles: [
      { file: 'src/main/java/org/jsoup/select/QueryParser.java', added: 44, removed: 3 },
      { file: 'src/main/java/org/jsoup/select/Selector.java', added: 9, removed: 1 },
    ],
    changedClasses: ['QueryParser', 'Selector'],
    status: 'passed',
    fullRun: false,
    testsRun: 185,
    timeSeconds: 192,
    tests: [
      { name: 'parsesHasPseudoSelector', testClass: 'QueryParserTest', risk: 0.89, status: 'passed', durationMs: 18, path: ['QueryParser', 'QueryParserTest'] },
      { name: 'selectsParentWithHas', testClass: 'SelectorTest', risk: 0.84, status: 'passed', durationMs: 24, path: ['Selector', 'SelectorTest'] },
      { name: 'combinesHasWithClass', testClass: 'SelectorTest', risk: 0.73, status: 'passed', durationMs: 21, path: ['Selector', 'SelectorTest'] },
      { name: 'rejectsEmptyHas', testClass: 'QueryParserTest', risk: 0.61, status: 'passed', durationMs: 9, path: ['QueryParser', 'QueryParserTest'] },
      { name: 'selectsByAttributeValue', testClass: 'SelectorTest', risk: 0.38, status: 'passed', durationMs: 16, path: ['QueryParser', 'Selector', 'SelectorTest'] },
    ],
  },
  {
    id: 2185,
    title: 'Allow <figure> and <figcaption> in default Safelist',
    author: 'priya-s',
    branch: 'feature/safelist-figure',
    opened: 'Yesterday',
    changedFiles: [{ file: 'src/main/java/org/jsoup/safety/Safelist.java', added: 4, removed: 0 }],
    changedClasses: ['Safelist'],
    status: 'passed',
    fullRun: false,
    testsRun: 96,
    timeSeconds: 100,
    tests: [
      { name: 'allowsFigureElements', testClass: 'SafelistTest', risk: 0.81, status: 'passed', durationMs: 12, path: ['Safelist', 'SafelistTest'] },
      { name: 'cleansFigureWithScript', testClass: 'CleanerTest', risk: 0.77, status: 'passed', durationMs: 19, path: ['Safelist', 'Cleaner', 'CleanerTest'] },
      { name: 'keepsCaptionText', testClass: 'CleanerTest', risk: 0.42, status: 'passed', durationMs: 11, path: ['Safelist', 'Cleaner', 'CleanerTest'] },
    ],
  },
  {
    id: 2184,
    title: 'Upgrade JUnit to 5.11 in pom.xml',
    author: 'dependabot',
    branch: 'chore/junit-upgrade',
    opened: 'Yesterday',
    changedFiles: [{ file: 'pom.xml', added: 3, removed: 3 }],
    changedClasses: [],
    status: 'passed',
    fullRun: true,
    testsRun: 1077,
    timeSeconds: 1120,
    tests: [],
  },
]

// ---------- Flaky tests ----------
export interface FlakyTest {
  name: string
  testClass: string
  score: number // 0–100
  flips: number
  runs: number
  history: ('P' | 'F')[]
  lastSeen: string
  cause: string
  quarantined: boolean
}

export const flakyTests: FlakyTest[] = [
  { name: 'handlesSlowResponse', testClass: 'HttpConnectionTest', score: 78, flips: 9, runs: 40, history: ['P','F','P','P','F','P','F','P','P','F','P','P'], lastSeen: '2 hours ago', cause: 'Network timeout (depends on response time)', quarantined: true },
  { name: 'followsRedirects', testClass: 'HttpConnectionTest', score: 54, flips: 6, runs: 40, history: ['P','P','F','P','P','P','F','P','P','P','F','P'], lastSeen: '1 day ago', cause: 'Calls a live external URL', quarantined: false },
  { name: 'parsesLargeDocumentQuickly', testClass: 'HtmlParserTest', score: 41, flips: 4, runs: 38, history: ['P','P','P','F','P','P','P','P','F','P','P','P'], lastSeen: '2 days ago', cause: 'Timing assertion on a slow CI machine', quarantined: false },
  { name: 'outputSettingsAreThreadSafe', testClass: 'DocumentTest', score: 33, flips: 3, runs: 36, history: ['P','P','P','P','F','P','P','P','P','P','F','P'], lastSeen: '4 days ago', cause: 'Shared state between parallel tests', quarantined: false },
  { name: 'iteratesAttributesInOrder', testClass: 'AttributesTest', score: 18, flips: 2, runs: 41, history: ['P','P','P','P','P','P','F','P','P','P','P','P'], lastSeen: '6 days ago', cause: 'Depends on HashMap ordering', quarantined: false },
]

// ---------- Metrics ----------
export const weeklyCiTime = [
  { day: 'Mon', full: 112, impactci: 21 },
  { day: 'Tue', full: 149, impactci: 30 },
  { day: 'Wed', full: 131, impactci: 24 },
  { day: 'Thu', full: 168, impactci: 39 },
  { day: 'Fri', full: 93, impactci: 17 },
  { day: 'Sat', full: 37, impactci: 9 },
  { day: 'Sun', full: 19, impactci: 19 },
] // minutes of CI time per day

export const weeklyTrend = [
  { week: 'W1', run: 100, skipped: 0, caught: 100 },
  { week: 'W2', run: 41, skipped: 59, caught: 100 },
  { week: 'W3', run: 33, skipped: 67, caught: 99.6 },
  { week: 'W4', run: 29, skipped: 71, caught: 99.8 },
  { week: 'W5', run: 27, skipped: 73, caught: 99.7 },
  { week: 'W6', run: 24, skipped: 76, caught: 99.8 },
]

export const prTimeComparison = [
  { pr: '#2179', full: 18.7, impactci: 3.1 },
  { pr: '#2180', full: 18.7, impactci: 5.4 },
  { pr: '#2181', full: 18.7, impactci: 1.2 },
  { pr: '#2182', full: 18.7, impactci: 6.8 },
  { pr: '#2183', full: 18.7, impactci: 2.3 },
  { pr: '#2185', full: 18.7, impactci: 1.7 },
  { pr: '#2186', full: 18.7, impactci: 3.2 },
  { pr: '#2187', full: 18.7, impactci: 6.2 },
]

export const evaluation = [
  { project: 'jsoup', commits: 150, mutants: 2140, testsRun: '27%', faultsCaught: '99.4%', timeSaved: '71%' },
  { project: 'Apache Commons Lang', commits: 200, mutants: 3685, testsRun: '22%', faultsCaught: '99.1%', timeSaved: '76%' },
  { project: 'Apache Commons CLI', commits: 120, mutants: 912, testsRun: '31%', faultsCaught: '99.7%', timeSaved: '66%' },
]
