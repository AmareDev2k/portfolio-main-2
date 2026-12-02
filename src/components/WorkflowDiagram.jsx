const stages = [
  ['Input', 'Context and constraints', 'Define latency targets, trace repository dependencies and model the relational data.'],
  ['Exploration', 'Compare proposals', 'Use Claude Opus for architecture and edge cases, Claude Sonnet for schema design and GitHub Copilot for scaffolding.'],
  ['Decision', 'Human validation', 'Inspect secrets, authorization and injection risks. Compare cost and complexity, then record the architecture decision.'],
  ['Output', 'Production release', 'Release the reviewed Java 17 and Spring Boot application with separate MVC and DAO layers and a verified MySQL schema.'],
];

export default function WorkflowDiagram() {
  return <ol className="workflow-diagram">{stages.map(([step, title, description]) =>
    <li key={step}><span className="micro">{step}</span><h4>{title}</h4><p>{description}</p></li>
  )}</ol>;
}
