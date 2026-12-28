import { JsonLdFaq } from "@/components/json-ld";
import { Section } from "@/components/section";

export function Faq({
  questions,
}: {
  questions: { question: string; answer: string }[];
}) {
  return (
    <Section title="Common questions">
      <dl>
        {questions.map((item) => (
          <div key={item.question}>
            <dt>{item.question}</dt>
            <dd>{item.answer}</dd>
          </div>
        ))}
      </dl>
      <JsonLdFaq questions={questions} />
    </Section>
  );
}
