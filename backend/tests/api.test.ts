import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('LexiGrid Backend API', () => {
  const app = createApp();

  it('returns health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('returns daily puzzle metadata without exposing the secret answer', async () => {
    const res = await request(app).get('/api/daily');
    expect(res.status).toBe(200);
    expect(res.body.puzzleId).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeof res.body.puzzleNumber).toBe('number');
    expect(res.body.answer).toBeUndefined();
  });

  it('validates and evaluates guesses on /api/daily/guess', async () => {
    const dailyRes = await request(app).get('/api/daily');
    const puzzleId = dailyRes.body.puzzleId as string;

    const invalidRes = await request(app)
      .post('/api/daily/guess')
      .send({ puzzleId, guess: 'ZZZZZ', previousGuesses: [] });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.accepted).toBe(false);
    expect(invalidRes.body.errorCode).toBe('NOT_IN_DICTIONARY');

    const validRes = await request(app)
      .post('/api/daily/guess')
      .send({ puzzleId, guess: 'CRANE', previousGuesses: [] });
    expect(validRes.status).toBe(200);
    expect(validRes.body.accepted).toBe(true);
    expect(validRes.body.evaluatedGuess.word).toBe('CRANE');
    expect(validRes.body.evaluatedGuess.statuses).toHaveLength(5);
  });

  it('starts a practice puzzle and evaluates guesses', async () => {
    const startRes = await request(app)
      .post('/api/practice/start')
      .send({ excludeWords: ['CRANE'] });
    expect(startRes.status).toBe(201);
    expect(startRes.body.puzzleId).toMatch(/^practice-/);
    expect(startRes.body.answer).toBeUndefined();

    const guessRes = await request(app)
      .post('/api/practice/guess')
      .send({
        puzzleId: startRes.body.puzzleId,
        guess: 'STONE',
        previousGuesses: [],
      });
    expect(guessRes.status).toBe(200);
    expect(guessRes.body.accepted).toBe(true);
    expect(guessRes.body.evaluatedGuess.statuses).toHaveLength(5);
  });

  it('validates and sends contact form via /api/contact', async () => {
    const sentPayloads: Array<{
      name: string;
      email: string;
      topic: string;
      message: string;
    }> = [];
    const appWithMailer = createApp({
      sendEmail: async (payload) => {
        sentPayloads.push(payload);
      },
    });

    const invalidRes = await request(appWithMailer)
      .post('/api/contact')
      .send({ name: '', email: 'bad', message: 'short' });
    expect(invalidRes.status).toBe(400);

    const validRes = await request(appWithMailer)
      .post('/api/contact')
      .send({
        name: 'Alex Rivera',
        email: 'alex@example.com',
        topic: 'bug',
        message: 'Testing the contact form SMTP endpoint.',
      });
    expect(validRes.status).toBe(200);
    expect(validRes.body.ok).toBe(true);
    expect(sentPayloads).toHaveLength(1);
    expect(sentPayloads[0]).toEqual({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      topic: 'bug',
      message: 'Testing the contact form SMTP endpoint.',
    });
  });
});
