/* Career Lab: starting levels for each background, and matching resume text to topics. Runs in the browser; nothing is sent anywhere. */
(function (root) {
  // Typical levels per background, 5 topics per domain in page order; anything not listed is New
  var BASE = {
    sre: { ml: '00001', sec: '11221', det: '10110', eng: '22010' }, secops: { sec: '22121', det: '00211', grc: '00011', eng: '11011' },
    pentest: { sec: '12120', rt: '10001', eng: '21012' }, dev: { ml: '00001', sec: '01101', eng: '22010' },
    ml: { ml: '22212', adv: '10000', eng: '21210' }, grc: { sec: '10000', grc: '11122', eng: '00010' }, student: { ml: '10000', eng: '10100' }
  };
  // Words that suggest experience with a topic; a|b are two names for one thing. One match = Aware, two or more = Practiced, never Expert.
  var WORDS = {
    'ML basics': ['scikit-learn', 'machine learning', 'xgboost', 'random forest', 'classification', 'supervised', 'pandas'],
    'Transformers & LLM internals': ['transformers?', 'attention mechanism', 'tokeniz\\w+', 'hugging ?face', 'bert', 'large language models?|llms?'],
    'Training & fine-tuning': ['fine-?tun\\w+', 'lora', 'rlhf', 'pytorch', 'tensorflow', 'model training'],
    'Embeddings & RAG': ['embeddings?', 'rag|retrieval-augmented', 'vector (?:database|store|search)', 'pinecone', 'langchain', 'llamaindex'],
    'Model serving & APIs': ['vllm', 'ollama', 'bedrock', 'openai', 'vertex ai', 'sagemaker', 'model serving', 'inference'],
    'Threat modeling': ['threat model\\w*', 'stride', 'data[- ]flow diagrams?', 'attack trees?'],
    'Application security': ['owasp', 'appsec|application security', 'burp suite', 'sast', 'dast', 'penetration test\\w*', 'secure code review'],
    'Cloud & identity security': ['iam', 'okta', 'entra', 'cloud security', 'least privilege', 'zero trust', 'cspm', 'guardduty', 'secrets management', 'vault'],
    'Network & infra security': ['firewalls?', 'waf', 'vpn', 'ids/ips', 'network security', 'cisco', 'network segmentation', 'hardening', 'egress'],
    'Secure SDLC & supply chain': ['sbom', 'devsecops', 'snyk', 'trivy', 'dependabot', 'supply[- ]chain security', 'secure sdlc', 'sigstore', 'cosign'],
    'Prompt injection': ['prompt[- ]injections?'], 'Jailbreaks & safety bypass': ['jailbreak\\w*'],
    'Data leakage': ['data leakage', 'dlp|data loss prevention', 'pii (?:redaction|masking)'],
    'OWASP Top 10 for LLMs': ['owasp (?:top 10 )?(?:for )?llms?(?: top 10)?'],
    'Tool & function-calling risks': ['(?:function|tool)[- ]calling', 'agentic ai|ai agents?'], 'MCP security': ['mcp|model context protocol'],
    'Agent identity & permissions': ['agent identity', 'non-human identit\\w+|workload identity'], 'Sandboxing & isolation': ['sandbox\\w*', 'gvisor', 'firecracker'],
    'Evasion attacks': ['adversarial (?:examples?|attacks?|machine learning)'], 'Privacy attacks': ['differential privacy', 'membership inference'],
    'Red-team methodology': ['red[- ]team\\w*'], 'Automated scanners': ['garak', 'promptfoo', 'pyrit'],
    'Findings & reporting': ['pentest reports?', 'vulnerability reports?', 'findings reports?'],
    'Guardrail frameworks': ['guardrails?', 'nemo|llama guard'], 'AI gateways & policy': ['(?:ai|llm) gateways?', 'litellm', 'open policy agent'],
    'AI telemetry & logging': ['opentelemetry', 'llm observability|langfuse', 'splunk|datadog|prometheus|grafana'],
    'Detection engineering for AI': ['detection engineering', 'siem', 'sigma rules?', 'mitre (?:att&ck|atlas)', 'sentinel', 'edr'],
    'AI incident response': ['incident response', 'on-?call', 'runbooks?', 'playbooks?', 'forensics', 'soar'],
    'Threat intel for AI': ['threat intelligence|threat intel', 'ioc', 'misp', 'cisa kev'],
    'NIST AI RMF': ['ai rmf|ai risk management framework'], 'EU AI Act & regulation': ['eu ai act', 'gdpr', 'hipaa'], 'ISO/IEC 42001': ['iso(?:/iec)? ?42001'],
    'AI risk assessment & inventory': ['risk assessments?', 'risk register', 'risk management'], 'Third-party AI risk': ['vendor risk', 'third[- ]party risk', 'soc 2'],
    'Python & scripting': ['python', 'bash', 'powershell', 'golang'],
    'Containers & cloud deployment': ['docker', 'kubernetes', 'terraform', 'aws', 'azure', 'gcp', 'helm', 'ci/cd', 'github actions'],
    'Reading & reproducing papers': ['arxiv', 'publications?', 'ph\\.?d', 'research assistant', 'conference paper', 'ieee', 'acm'],
    'Writing & sharing': ['blog', 'technical writing', 'conference talk', 'speaker', 'documentation'], 'Responsible disclosure': ['bug bounty', 'hackerone', 'bugcrowd', 'responsible disclosure', 'cve-\\d{4}-\\d+']
  };
  // Job words used to guess the background
  var JOB = {
    sre: 'site reliability|\\bsre\\b|devops|platform engineer|infrastructure engineer|systems? administrator', secops: 'security engineer|soc analyst|security analyst|appsec|security operations|detection engineer',
    pentest: 'penetration tester|pentester|red team|offensive security|\\boscp\\b', dev: 'software engineer|software developer|full[- ]stack|backend|front[- ]?end|web developer',
    ml: 'machine learning engineer|data scientist|ml engineer|\\bmlops\\b|data engineer', grc: 'grc (?:analyst|engineer|manager|specialist)|compliance (?:analyst|officer|manager|specialist)|\\bauditor\\b|risk (?:analyst|manager|officer)|governance (?:analyst|manager|lead)', student: '\\bstudent\\b|\\bintern\\b|expected graduation|coursework'
  };

  // text -> {bg: background id, hits: [{i: topic index, w: words found, v: level}]}, strongest first; null when there is too little text
  function match(text, topics) {
    text = String(text).replace(/\s+/g, ' ').trim();
    if (text.length < 120) return null;
    var hits = [];
    topics.forEach(function (name, i) {
      var w = [];
      (WORDS[name] || []).forEach(function (r) { var m = new RegExp('(?:^|[^a-z0-9])(' + r + ')(?![a-z0-9])', 'i').exec(text); if (m) w.push(m[1]); });
      if (w.length) hits.push({ i: i, w: w, v: w.length > 1 ? 2 : 1 });
    });
    hits.sort(function (a, b) { return b.v - a.v || b.w.length - a.w.length; });
    // the most frequent job title wins; the top of a resume counts more
    var bg = 'student', top = 0;
    Object.keys(JOB).forEach(function (k) {
      var re = new RegExp(JOB[k], 'gi'), n = (text.match(re) || []).length + 3 * (text.slice(0, 500).match(re) || []).length;
      if (n > top) { top = n; bg = k; }
    });
    return { bg: bg, hits: hits };
  }

  var api = { BASE: BASE, WORDS: WORDS, JOB: JOB, match: match };
  if (typeof module === 'object') module.exports = api; else root.CareerMatch = api;
})(typeof window === 'object' ? window : this);
