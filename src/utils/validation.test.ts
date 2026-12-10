import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validatePersonName,
  validateIndianMobile,
  formatAadhaarInput,
  validateAadhaar,
  calculateAge,
  validateDob18Plus,
  formatDobDDMMYYYY,
  generateEpicNumber,
  generateDynamicOtp,
  generateBallotRef,
  evaluateSerialInput,
} from './validation';
import { getVoteFanfareNotes, VOTE_MUSIC_DURATION_MS } from './voteAudio';

test('validatePersonName requires at least 3 alphabetic letters', () => {
  assert.equal(validatePersonName('Al').valid, false);
  assert.equal(validatePersonName('A. B.').valid, false);
  assert.equal(validatePersonName('Ananya Deshmukh').valid, true);
  assert.equal(validatePersonName("O'Connor").valid, true);
  assert.equal(validatePersonName('1234').valid, false);
});

test('validateIndianMobile enforces 10 digits starting 6-9', () => {
  assert.equal(validateIndianMobile('9876543210').valid, true);
  assert.equal(validateIndianMobile('6000000001').valid, true);
  assert.equal(validateIndianMobile('5876543210').valid, false);
  assert.equal(validateIndianMobile('987654321').valid, false);
  assert.equal(validateIndianMobile('0123456789').valid, false);
});

test('Aadhaar formatting and validation rejects starting 0/1 and identical digits', () => {
  assert.equal(formatAadhaarInput('234567890123'), '2345 6789 0123');
  assert.equal(validateAadhaar('2345 6789 0123').valid, true);
  assert.equal(validateAadhaar('0345 6789 0123').valid, false);
  assert.equal(validateAadhaar('1345 6789 0123').valid, false);
  assert.equal(validateAadhaar('2222 2222 2222').valid, false);
  assert.equal(validateAadhaar('999999999999').valid, false);
  assert.equal(validateAadhaar('23456789012').valid, false);
});

test('18+ DOB validation computes exact birthday boundary', () => {
  const ref = new Date(2026, 11, 9); // Dec 9, 2026
  assert.equal(calculateAge('2008-12-09', ref), 18);
  assert.equal(validateDob18Plus('2008-12-09', ref).valid, true);
  assert.equal(calculateAge('2008-12-10', ref), 17);
  assert.equal(validateDob18Plus('2008-12-10', ref).valid, false);
  assert.equal(formatDobDDMMYYYY('2004-05-19'), '19-05-2004');
});

test('EPIC number combines first 3 letters + last 7 Aadhaar digits', () => {
  assert.equal(generateEpicNumber('Ananya Deshmukh', '2345 6789 0123'), 'ANA7890123');
  assert.equal(generateEpicNumber('Om', '987654321098'), 'OMX4321098');
});

test('Dynamic OTP generates 4-digit codes always distinct from previous', () => {
  let prev: string | null = null;
  for (let i = 0; i < 40; i += 1) {
    const next = generateDynamicOtp(prev);
    assert.match(next, /^[1-9]\d{3}$/);
    assert.notEqual(next, prev);
    prev = next;
  }
});

test('Ballot Ref formats VVPAT-<SHORT>-<last4mobile><last4aadhaar>', () => {
  assert.equal(
    generateBallotRef('BVP', '9876543210', '2345 6789 0123'),
    'VVPAT-BVP-32100123'
  );
});

test('Serial input allows typing 0 before 01-03 without flashing premature error', () => {
  assert.deepEqual(evaluateSerialInput('0'), {
    sanitized: '0',
    matchedSerial: null,
    error: null,
  });
  assert.deepEqual(evaluateSerialInput('01'), {
    sanitized: '01',
    matchedSerial: '01',
    error: null,
  });
  assert.deepEqual(evaluateSerialInput('03'), {
    sanitized: '03',
    matchedSerial: '03',
    error: null,
  });
  assert.equal(evaluateSerialInput('04').error !== null, true);
  assert.equal(evaluateSerialInput('15').error !== null, true);
});

test('Vote confirmation music schedule spans 3 seconds cleanly', () => {
  const notes = getVoteFanfareNotes();
  assert.equal(VOTE_MUSIC_DURATION_MS, 3000);
  assert.equal(notes.length > 0, true);
  const maxEndSec = Math.max(...notes.map((n) => n.startSec + n.durationSec));
  assert.equal(maxEndSec >= 2.95 && maxEndSec <= 3.1, true);
});
