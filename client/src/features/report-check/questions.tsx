import { TextField } from "@/components/shared/fields";
import { Button } from "@/components/ui/button";
import { hasPersonalId, PERSONAL_ID_MESSAGE } from "@/lib/pii";

export interface Answer {
  bad: boolean;
  account: string;
}
export type Answers = Record<string, Answer | undefined>;

interface Question {
  issue: string;
  ask: string;
  where: string;
  /** Asked about the whole report, so it is needed even when the PDF was read. */
  always?: boolean;
  /** Label of the follow-up field. Without one, nothing is typed. */
  follow?: string;
}

const ACCOUNT = "Which account? Lender and type only";

export const QUESTIONS: Question[] = [
  { issue: "not-mine", ask: "Is every loan and card listed really yours?", where: "Look at each lender name in the accounts section.", follow: ACCOUNT },
  { issue: "closed-shown-open", ask: "Are the loans and cards you closed shown as closed?", where: "A closed account has a closing date.", follow: ACCOUNT },
  { issue: "wrong-late-payment", ask: "Are the payments you made on time shown as on time?", where: "In payment history, 000 or STD means on time. 030 means 30 days late.", follow: ACCOUNT },
  { issue: "wrong-balance", ask: "Are balances and limits correct?", where: "Compare with your statement for the same month.", follow: ACCOUNT },
  { issue: "unknown-enquiry", ask: "Did you make every enquiry listed?", where: "Look at the enquiries section, usually near the end. Each loan or card you applied for appears there.", always: true, follow: "Which lender?" },
  { issue: "wrong-personal-details", ask: "Are your name, date of birth and PAN correct?", where: "Check them on your report. Do not type them here.", always: true },
];

export const answerError = (question: Question, answer: Answer | undefined) => {
  if (!answer?.bad || !question.follow) return undefined;
  if (!answer.account.trim()) return "Fill this in";
  return hasPersonalId(answer.account) ? PERSONAL_ID_MESSAGE : undefined;
};

export function QuestionList({ questions, answers, showErrors, onAnswer }: { questions: Question[]; answers: Answers; showErrors: boolean; onAnswer: (issue: string, answer: Answer) => void }) {
  return (
    <ul className="panel divide-y">
      {questions.map((question) => {
        const { issue, ask, where, follow } = question;
        const answer = answers[issue];
        const error = answerError(question, answer);
        const choose = (bad: boolean) => onAnswer(issue, { bad, account: answer?.account ?? "" });
        return (
          <li key={issue} className="grid gap-4 p-5 sm:p-6">
            <div className="grid items-center gap-4 md:grid-cols-[1fr_auto]">
              <div>
                <p className="text-lg font-semibold">{ask}</p>
                <p className="text-muted-foreground">{where}</p>
                {showErrors && !answer && <p className="mt-1 text-sm text-destructive">Choose an answer.</p>}
              </div>
              <div role="group" aria-label={ask} className="flex flex-wrap gap-2">
                <Button size="xl" className="px-6" variant={answer?.bad === false ? "default" : "outline"} aria-pressed={answer?.bad === false} onClick={() => choose(false)}>
                  Yes, all fine
                </Button>
                <Button
                  size="xl"
                  variant="outline"
                  aria-pressed={answer?.bad === true}
                  className={answer?.bad ? "border-coral-deep bg-coral-deep px-6 text-white hover:bg-coral-deep hover:text-white" : "px-6"}
                  onClick={() => choose(true)}
                >
                  No, a problem
                </Button>
              </div>
            </div>
            {answer?.bad && follow && (
              <TextField
                label={follow}
                placeholder={issue === "unknown-enquiry" ? "Bajaj Finance" : "HDFC Bank, credit card"}
                maxLength={120}
                value={answer.account}
                error={error && (showErrors || answer.account) ? error : undefined}
                onChange={(account) => onAnswer(issue, { bad: true, account })}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
