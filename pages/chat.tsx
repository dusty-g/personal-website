import Head from 'next/head';
import { useRef, useState, type FormEvent } from 'react';
import Nav from 'src/components/nav';
import styles from '../styles/Chat.module.css';
import { MAX_HISTORY_LENGTH, MAX_MESSAGE_LENGTH, type ChatMessage } from '../utils/resumeChat';

const STARTERS = [
  'What did Dusty ship at Amazon?',
  'What does Dusty work on at Salesforce?',
  'What did Dusty contribute to Rule 30?',
];

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  async function ask(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || question.length > MAX_MESSAGE_LENGTH || inFlight.current) return;
    inFlight.current = true;
    setPending(question);
    setError('');
    setInput(question);
    const history: ChatMessage[] = [
      ...messages.slice(-(MAX_HISTORY_LENGTH - 1)),
      { role: 'user', content: question },
    ];

    try {
      const response = await fetch('/api/chatBot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      const data = await response.json();
      if (!response.ok || data.role !== 'assistant' || typeof data.content !== 'string') {
        throw new Error('No answer');
      }
      setMessages([...messages, { role: 'user', content: question }, data]);
      setInput('');
    } catch {
      setError('Couldn’t get an answer. Your question is still here if you want to retry.');
    } finally {
      setPending('');
      inFlight.current = false;
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(input);
  }

  return (
    <>
      <Head>
        <title>Résumé Bot | Dusty Galindo</title>
        <meta name="description" content="Ask about Dusty Galindo’s software engineering experience and public projects." />
      </Head>
      <Nav />
      <main className="main">
        <h1>Résumé Bot</h1>
        <p className={styles.description}>
          Ask about my work at Salesforce or Amazon, or what I’ve built outside of work.
          The bot answers from a short career profile, so it may not know every detail.
          Please don’t enter confidential information.
        </p>
        <section className={styles.conversation} aria-label="Résumé conversation">
          {messages.length === 0 && (
            <div className={styles.starters}>
              {STARTERS.map(question => (
                <button key={question} type="button" disabled={!!pending} onClick={() => void ask(question)}>
                  {question}
                </button>
              ))}
            </div>
          )}
          <div role="log" aria-label="Messages">
            {[...messages, ...(pending ? [{ role: 'user', content: pending }] : [])].map((message, index) => (
              <div key={index} className={`${styles.message} ${message.role === 'user' ? styles.user_message : styles.assistant_message}`}>
                <strong>{message.role === 'user' ? 'You: ' : 'Bot: '}</strong>{message.content}
              </div>
            ))}
          </div>
          {pending && <p role="status">Getting an answer…</p>}
          {error && <p role="alert">{error}</p>}
          <form className={styles.composer} onSubmit={onSubmit}>
            <label htmlFor="resume-question">Your question</label>
            <div className={styles.controls}>
              <input id="resume-question" type="text" value={input} placeholder="Ask about a project or role"
                onChange={event => setInput(event.target.value)} maxLength={MAX_MESSAGE_LENGTH}
                className={styles.textInput} readOnly={!!pending} />
              <button className={styles.submitButton} disabled={!!pending || !input.trim()} type="submit">Ask</button>
            </div>
            {(messages.length > 0 || error) && (
              <button type="button" disabled={!!pending} className={styles.reset} onClick={() => {
                setMessages([]);
                setInput('');
                setError('');
              }}>Start over</button>
            )}
          </form>
        </section>
      </main>
    </>
  );
}
