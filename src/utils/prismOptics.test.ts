import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILT_IN_PRESETS,
  DEFAULT_INSCRIPTION,
  DEFAULT_PRISM_CONFIG,
  computeBirefringence,
  generateMandalaPetals,
  validateInscription,
  validatePresetName,
} from './prismOptics';

test('computeBirefringence splits blue extraordinary ray sharper than yellow ordinary ray', () => {
  const metrics = computeBirefringence(DEFAULT_PRISM_CONFIG);
  assert.ok(metrics.nBlue > metrics.nYellow, 'nBlue should exceed nYellow');
  assert.ok(
    metrics.refractionBlueDeg < metrics.refractionYellowDeg,
    'Higher refractive index bends blue closer to the normal',
  );
  assert.ok(metrics.angularSplitDeg > 0, 'Twin rays must have positive angular split');
  assert.equal(metrics.totalRefractedBeams, DEFAULT_PRISM_CONFIG.symmetry * 4);
});

test('computeBirefringence responds monotonically to birefringenceDelta and balance', () => {
  const lowSplit = computeBirefringence({
    ...DEFAULT_PRISM_CONFIG,
    birefringenceDelta: 0.025,
  });
  const highSplit = computeBirefringence({
    ...DEFAULT_PRISM_CONFIG,
    birefringenceDelta: 0.11,
  });
  assert.ok(highSplit.angularSplitDeg > lowSplit.angularSplitDeg);

  const yellowHeavy = computeBirefringence({
    ...DEFAULT_PRISM_CONFIG,
    yellowBlueBalance: 90,
  });
  const blueHeavy = computeBirefringence({
    ...DEFAULT_PRISM_CONFIG,
    yellowBlueBalance: 10,
  });
  assert.ok(yellowHeavy.yellowIntensity > blueHeavy.yellowIntensity);
  assert.ok(blueHeavy.blueIntensity > yellowHeavy.blueIntensity);
});

test('generateMandalaPetals builds finite coordinates matching symmetry count', () => {
  const petals = generateMandalaPetals(
    { ...DEFAULT_PRISM_CONFIG, symmetry: 10 },
    240,
    Math.PI / 6,
  );
  assert.equal(petals.length, 10);
  for (const p of petals) {
    assert.ok(Number.isFinite(p.yellowTip.x) && Number.isFinite(p.yellowTip.y));
    assert.ok(Number.isFinite(p.blueTip.x) && Number.isFinite(p.blueTip.y));
    assert.ok(
      Math.hypot(p.yellowTip.x - p.blueTip.x, p.yellowTip.y - p.blueTip.y) > 1,
      'Yellow and blue twin tips should be spatially distinct',
    );
  }
});

test('validatePresetName rejects empty and duplicate names and accepts unique names', () => {
  const existing = BUILT_IN_PRESETS.map((p) => p.name);
  assert.equal(validatePresetName('   ', existing).valid, false);
  assert.equal(validatePresetName('Peridot Twin Crown', existing).valid, false);

  const ok = validatePresetName('  David & Isaiah Solstice  ', existing);
  assert.equal(ok.valid, true);
  if (ok.valid) {
    assert.equal(ok.value, 'David & Isaiah Solstice');
  }
});

test('validateInscription preserves davidehau78@gmail.com and isaiah9238@gmail.com and catches invalid input', () => {
  const validDefault = validateInscription(DEFAULT_INSCRIPTION);
  assert.equal(validDefault.valid, true);
  if (validDefault.valid) {
    assert.equal(validDefault.value.recipientEmail, 'davidehau78@gmail.com');
    assert.equal(validDefault.value.bestFriendEmail, 'isaiah9238@gmail.com');
  }

  const badEmail = validateInscription({
    ...DEFAULT_INSCRIPTION,
    recipientEmail: 'not-an-email',
  });
  assert.equal(badEmail.valid, false);

  const shortNote = validateInscription({
    ...DEFAULT_INSCRIPTION,
    blessing: 'short',
  });
  assert.equal(shortNote.valid, false);
});
