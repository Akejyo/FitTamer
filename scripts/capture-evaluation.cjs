// Optional evidence tool: requires playwright-core outside the app dependencies.
// NODE_PATH=/tmp/fittamer-screenshot-tools/node_modules node scripts/capture-evaluation.cjs
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

const origin = process.env.EVALUATION_URL || 'http://localhost:8084';
const output = path.resolve(__dirname, '../output/evaluation/after_screenshots');
const evidence = [];
const errors = [];

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  // Isolated browser storage: the user's running demo is never reset.
  const context = await browser.newContext({
    viewport: { width: 520, height: 1250 }, deviceScaleFactor: 2,
    timezoneId: 'America/New_York', reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  const button = name => page.getByRole('button', { name, exact: true });
  const tab = name => page.getByRole('tab', { name, exact: true });
  const text = value => page.getByText(value, { exact: true });
  async function visible(locator) { await locator.last().waitFor({ state: 'visible' }); }
  async function capture(file, issue, description) {
    await page.evaluate(async () => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      await document.fonts.ready;
    });
    await page.mouse.move(0, 0);
    await page.evaluate(() => window.scrollTo(0, 0));
    // Chromium screenshots contain no OS cursor. No AI repair or UI replacement.
    let previous, frame;
    for (let attempt = 0; attempt < 20; attempt++) {
      frame = await page.screenshot({ animations: 'disabled', caret: 'hide' });
      if (previous && frame.equals(previous)) break;
      previous = frame;
      if (attempt === 19) throw new Error(`Screenshot did not settle: ${file}`);
    }
    await fs.writeFile(path.join(output, file), frame);
    evidence.push({ file, issue, description, url: page.url(), viewport: page.viewportSize() });
    console.log('Saved', file);
  }
  async function savedState() {
    return page.evaluate(() => JSON.parse(localStorage.getItem('fittamer-progress-v1')).state);
  }
  async function waitState(predicate) {
    try { await page.waitForFunction(predicate, null, { timeout: 15000 }); }
    catch (error) { console.log('DEBUG STATE', await savedState(), await page.locator('body').innerText()); throw error; }
  }
  await page.goto(origin, { waitUntil: 'networkidle', timeout: 120000 });
  await visible(text('Companion energy'));

  await tab('Pets').click();
  await visible(text('1 / 3 DISCOVERED'));
  await capture('H2-3_01_collection.png', 'H2-3', 'The counter and grid both use the three pets supported by this demo.');

  await tab('Party').click();
  await button('+ Create a party').click();
  await button('+ Add friends').click();
  await button('+ Add').first().click();
  await button('Done').click();
  await button('Create your party →').click();
  await button('Hatch your party egg ✨').click();
  await button('Weekly goal & progress →').click();
  await visible(page.getByRole('textbox', { name: 'Weekly goal minutes' }));
  await capture('H1-2_01_week_dates.png', 'H1-2', 'Weekly goal shows its date range, Monday reset, and eligible movement.');
  await button('View weekly recap →').click();
  await visible(text('Your week, together.'));
  await capture('H1-2_02_recap_period.png', 'H1-2', 'Recap identifies the same week and activity.');
  await button('✕').click();
  await text('Your week, together.').waitFor({state:'hidden'});

  const target = page.getByRole('textbox', { name: 'Weekly goal minutes' });
  await target.fill('45');
  await button('Set weekly goal').click();
  await waitState(() => JSON.parse(localStorage.getItem('fittamer-progress-v1')).state.goal === 45);
  await capture('H7-2_01_custom_45_minutes.png', 'H7-2', 'A directly entered 45-minute target saves and updates shared progress.');
  await button('+').click();
  assert.equal(await target.inputValue(), '50');
  await button('−').click();
  assert.equal(await target.inputValue(), '45');
  await target.fill('29');
  assert.equal(await button('Set weekly goal').isDisabled(), true);
  await capture('H7-2_02_invalid_target.png', 'H7-2 / H9', 'Invalid input explains the 30–300 whole-minute limit and prevents saving.');
  await target.fill('300');
  assert.equal(await button('+').isDisabled(), true);
  await target.fill('30');
  assert.equal(await button('−').isDisabled(), true);
  await target.fill('45');
  await button('Set weekly goal').click();

  await button('Stretching').click();
  await button('Set weekly goal').click();
  await waitState(() => JSON.parse(localStorage.getItem('fittamer-progress-v1')).state.goalActivity === 'Stretching');
  await visible(text('0 counted · Walking excluded'));
  assert.equal((await savedState()).activity, 'Walking');
  assert.equal((await savedState()).friends[0].activity, 'Walking');
  await capture('H2-2_01_activity_filter.png', 'H2-2', 'A Stretching goal excludes Ben’s Walking contribution without rewriting its activity.');
  assert.equal(await button('Demo: add 10 movement minutes').count(), 0);
  await capture('H8-1_01_goal_tools_collapsed.png', 'H8-1', 'Goal demo shortcuts are collapsed by default.');

  await page.setViewportSize({ width: 390, height: 1200 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await capture('H7-2_03_phone_width.png', 'H7-2', 'Custom target controls fit a 390 CSS-pixel phone width. Web renderer, not a native iPhone capture.');
  await page.setViewportSize({ width: 320, height: 1000 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.setViewportSize({ width: 520, height: 1250 });

  await button('Open profile').click();
  await visible(text('Favorite activity'));
  await capture('H2-2_02_profile_preference.png', 'H2-2', 'Profile retains Walking as the preference after a Stretching goal is saved.');
  assert.equal(await button('Sign out').count(), 0);
  await capture('H2-1_01_close_profile.png', 'H2-1', 'The former Sign out action is accurately labelled Close profile.');
  await button('Close profile').click();
  await button('Open profile').click();
  await visible(text('Profile'));
  await capture('H2-1_02_reopened_profile.png', 'H2-1', 'Reopening the profile is consistent with closing it, with no false sign-out promise.');
  await button('Close profile').click();

  await tab('Home').click();
  await button('Start a pet hunt →').click();
  await button('Start hunt →').click();
  await button('Invite friends').click();
  await button('+ Add').first().click();
  await capture('H3-1_01_unconfirmed_draft.png', 'H3-1', 'Ben is selected in a draft; Invite is the explicit confirmation step.');
  await button('✕').click();
  assert.equal((await savedState()).hunt.invited.length, 0);
  assert.equal(await page.getByText(/Joining your hunt/).count(), 0);
  await capture('H3-1_02_cancel_discards.png', 'H3-1', 'Closing with X discards the draft: no cheerer was added.');
  await button('Invite friends').click();
  await button('+ Add').first().click();
  await button('Invite (1)').click();
  await waitState(() => JSON.parse(localStorage.getItem('fittamer-progress-v1')).state.hunt.invited[0] === 'Ben');
  await button('Demo: keep walking →').click();
  await visible(text('33%'));
  await capture('H3-2_01_active_hunt.png', 'H3-2', 'The hunt has 33% progress and a confirmed Ben invitation.');
  await tab('Home').click();
  await button('Find Panda →').click();
  await visible(text('33%'));
  assert.equal((await savedState()).hunt.step, 1);
  assert.equal((await savedState()).hunt.invited[0], 'Ben');
  await capture('H3-2_02_after_navigation.png', 'H3-2', 'Returning through Home restores progress and the confirmed invitation.');

  await button('Demo: keep walking →').click();
  await button('Demo: keep walking →').click();
  await button('Catch Panda ✨').click();
  await button('Back home →').click();
  await visible(text('180 XP ✦'));
  await waitState(() => JSON.parse(localStorage.getItem('fittamer-progress-v1')).state.eggs === 1);
  const beforeReload = await savedState();
  await capture('H1-1_01_saved_progress.png', 'H1-1', 'Completed hunt: 180 XP, 55% energy, one egg, and an existing party.');
  await page.reload({ waitUntil: 'networkidle' });
  await visible(text('180 XP ✦'));
  assert.deepEqual(await savedState(), beforeReload);
  await capture('H1-1_02_after_reload.png', 'H1-1', 'Reload restores the exact saved rewards, party, preference and goal.');
  await visible(button('ϟ Recharge'));
  await capture('H7-1_01_recharge_at_55_percent.png', 'H7-1', 'Recharge remains available with 55% companion energy.');

  await button('ϟ Recharge').click();
  await button('Start →').first().click();
  await button('Pause').click();
  assert.equal(await button('Skip timer').count(), 0);
  await capture('H8-1_02_recharge_tools_collapsed.png', 'H8-1', 'Only task controls appear in the main stack; Demo tools is collapsed.');
  await button('Demo tools').click();
  await visible(button('Skip timer'));
  await capture('H8-1_03_recharge_tools_expanded.png', 'H8-1', 'Demo-only skip control appears inside an explicitly expanded section.');
  await button('Skip timer').click();
  assert.equal(await button('Done · collect rewards').isEnabled(), true);
  await button('Done · collect rewards').click();
  await visible(text('Refreshed!'));
  await button('Back home →').click();
  await capture('H10-1_01_help_entry.png', 'H10-1', 'A concise How this demo works entry is available from Home.');
  await button('How this demo works').click();
  await visible(text('Weekly party goal'));
  await capture('H10-1_02_help.png', 'H10-1', 'In-app help explains local saving, simulation, rewards and weekly reset rules.');
  await button('Open profile').click();
  await button('Settings').click();
  await visible(button('How this demo works'));
  await capture('H10-1_03_settings_help_entry.png', 'H10-1', 'Profile Settings provides the same help destination.');
  await button('How this demo works').click();
  await visible(text('Weekly party goal'));

  assert.deepEqual(errors, [], 'No uncaught page errors');
  await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify({
    capturedAt: new Date().toISOString(), renderer: 'Expo web in isolated headless Microsoft Edge',
    cursorHandling: 'Direct Playwright screenshots exclude the OS pointer; caret hidden and inputs blurred. No AI edits.',
    noIssue: { H9: 'No original issue; goal validation additionally checked in H7-2_02.', Other: 'No distinct issue outside Nielsen categories; no fabricated before/after violation.' },
    screenshots: evidence, uncaughtPageErrors: errors,
  }, null, 2));
  console.log(`Verified and captured ${evidence.length} screenshots.`);
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
