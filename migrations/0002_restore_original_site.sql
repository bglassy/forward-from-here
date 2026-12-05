ALTER TABLE posts ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;
ALTER TABLE posts ADD COLUMN newsletter_sent_at TEXT;
ALTER TABLE posts ADD COLUMN newsletter_recipient_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE subscribers ADD COLUMN active INTEGER NOT NULL DEFAULT 1;
ALTER TABLE subscribers ADD COLUMN subscribed_at TEXT;
ALTER TABLE subscribers ADD COLUMN unsubscribed_at TEXT;
ALTER TABLE subscribers ADD COLUMN unsubscribed_by TEXT;
ALTER TABLE subscribers ADD COLUMN welcome_email_sent_at TEXT;
ALTER TABLE subscribers ADD COLUMN welcome_email_failed_at TEXT;
ALTER TABLE settings ADD COLUMN about_json TEXT NOT NULL DEFAULT '[]';
CREATE TABLE IF NOT EXISTS newsletter_log (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  recipient TEXT NOT NULL DEFAULT '',
  attempted_at TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  sent INTEGER NOT NULL DEFAULT 0,
  message TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS subscribers_status_date ON subscribers(active, subscribed_at DESC);

INSERT OR IGNORE INTO settings(key, value) VALUES
  ('site_title', 'Forward From Here'),
  ('hero_heading', 'Still Becoming'),
  ('hero_subheading', 'Reflections on growth, recovery, and what comes next.'),
  ('author', 'Braden Glasgow'),
  ('site_private', 'true'),
  ('show_subscribe', 'true'),
  ('accent', '#f58220'),
  ('navy', '#062d50'),
  ('footer_line', 'Reflections • Growth • A Better Direction'),
  ('x_url', ''),
  ('facebook_url', ''),
  ('about_json', '[]');

UPDATE settings SET value = '["Forward From Here is a place for reflection, growth, recovery, and figuring out what comes next.","I started this site because I’ve spent enough time looking backward to know that the past can teach us a lot, but it can also become a place we get stuck. There are things I’m proud of, things I regret, lessons I learned the hard way, and parts of my life I’m still trying to understand. Writing gives me a way to sort through all of it.","A lot of what I share here comes from readings, quotes, experiences, and ideas that make me stop and think. Sometimes they’re about recovery. Sometimes they’re about relationships, mistakes, responsibility, second chances, or simply becoming a better version of myself. The point isn’t to pretend I have everything figured out. I definitely don’t.","It’s more about paying attention.","I’ve learned that change usually isn’t one huge moment where everything suddenly makes sense. Most of the time, it happens quietly through small decisions. Owning something I did wrong. Handling a situation differently than I would have before. Showing up when it would be easier to disappear. Helping someone else. Letting go of something I can’t change.","Those moments add up.","That’s really what Forward From Here means to me. I can’t rewrite where I’ve been, but I still have a say in where I go from here.","Some reflections will be serious. Others may be hopeful, uncomfortable, unfinished, or even contradictory. That feels more honest to me. Growth isn’t always a straight line, and I don’t want this site to pretend otherwise.","If something I write helps another person look at their own life differently, feel a little less alone, or realize that their next chapter doesn’t have to look like the last one, then sharing it was worth it.","This isn’t a site about having all the answers.","It’s about continuing to ask better questions, learning from what’s behind me, and keeping my attention on what’s ahead.","Still becoming. Still learning. Still moving forward."]'
WHERE key='about_json' AND value='[]';

INSERT OR IGNORE INTO posts
  (id, slug, title, excerpt, body, status, published_at, featured, created_at, updated_at)
VALUES
  ('original-doing-better-than-i-feel', 'doing-better-than-i-feel', 'Doing Better Than I Feel',
   'Sometimes I’m doing better than I give myself credit for. The action can come first, and my mindset can catch up.',
   '["This makes me think about how much my actions can affect the way I feel about myself. There are days when my thoughts are negative or I just don’t feel like I’m doing very well, but that doesn’t always mean I’m actually moving backward. Sometimes I’m doing better than I give myself credit for.","I’ve also noticed that when I’m frustrated with myself, it can come out in the way I treat other people. Being impatient or shutting people out usually doesn’t make anything better. On the other hand, when I make the effort to be patient, helpful, or just treat someone with respect even when I’m having a rough day, it usually changes something in me too.","For me, the biggest message here is that I don’t always have to wait until I feel better before I start acting better. Sometimes the action has to come first. If I keep making better choices and treating people the way I want to be treated, my mindset can eventually catch up. That feels like a much more realistic way to keep growing, one decision at a time."]',
   'published', '2026-08-30', 1, '2026-08-30T12:00:00.000Z', '2026-08-30T12:00:00.000Z'),
  ('original-dont-look-back', 'dont-look-back', 'Don’t Look Back',
   'I can take responsibility for what happened without letting guilt become the thing that defines me.',
   '["This reminds me that moving forward doesn’t mean pretending my past never happened. There are choices I’ve made, people I’ve hurt, and situations I wish I could go back and handle differently. I can acknowledge those things and take responsibility for them without letting guilt become the thing that defines me.","For a long time, it can be easy to get stuck replaying old mistakes and thinking about what should have been different. But there comes a point where constantly looking backward starts taking energy away from the life I’m trying to build now. I can’t change what already happened, but I can learn from it, make things right where I’m able to, and make better choices going forward.","To me, recovery is giving myself the chance to become someone different through my actions, not just my intentions. I want to focus more on where I’m headed, the goals I still have, and the kind of person I want to be. My past will always be part of my story, but it doesn’t have to be the ending."]',
   'published', '2026-08-29', 0, '2026-08-29T12:00:00.000Z', '2026-08-29T12:00:00.000Z'),
  ('original-lightening-the-burden', 'lightening-the-burden', 'Lightening the Burden',
   'Even the parts of my past I’m not proud of can have some purpose if they help someone else find a way forward.',
   '["This makes me think about how even the parts of my past that I’m not proud of can still have some purpose. If sharing what I’ve been through helps someone else feel less alone or gives them a little hope, then those experiences aren’t completely wasted. I can’t change where I’ve been, but I can use it to help someone else find a way forward."]',
   'published', '2026-08-28', 0, '2026-08-28T12:00:00.000Z', '2026-08-28T12:00:00.000Z'),
  ('original-giving-it-away', 'giving-it-away', 'Giving It Away',
   'Recovery isn’t just about what I can get from it. There’s a different kind of strength in being useful to someone else.',
   '["This reminds me that recovery isn’t just about what I can get from it. A big part of staying on the right path is being willing to give back, help other people, and use what I’ve learned for something bigger than myself. I think there’s a different kind of strength that comes from being useful to someone else."]',
   'published', '2026-08-26', 0, '2026-08-26T12:00:00.000Z', '2026-08-26T12:00:00.000Z'),
  ('original-freedom-from-the-wreckage', 'freedom-from-the-wreckage', 'Freedom From the Wreckage',
   'Making amends won’t erase what happened, but it gives me a chance to take responsibility and move forward differently.',
   '["This reminds me that I don’t have to stay trapped by the things I’ve done in the past. Making amends won’t erase what happened, but it gives me a chance to take responsibility and move forward differently. For me, real freedom means facing the damage I caused, doing what I can to make it right, and not letting my past keep deciding who I am today."]',
   'published', '2026-08-25', 0, '2026-08-25T12:00:00.000Z', '2026-08-25T12:00:00.000Z'),
  ('original-coming-soon', 'coming-soon', 'Coming soon',
   'This is Forward From Here, a brand new site that’s just getting started.',
   '["This is Forward From Here, a brand new site that’s just getting started. Things will be up and running here shortly."]',
   'draft', NULL, 0, '2026-08-30T12:00:00.000Z', '2026-08-30T12:00:00.000Z');

UPDATE posts SET body='[\"This makes me think about how much my actions can affect the way I feel about myself. There are days when my thoughts are negative or I just don’t feel like I’m doing very well, but that doesn’t always mean I’m actually moving backward. Sometimes I’m doing better than I give myself credit for.\",\"I’ve also noticed that when I’m frustrated with myself, it can come out in the way I treat other people. Being impatient or shutting people out usually doesn’t make anything better. On the other hand, when I make the effort to be patient, helpful, or just treat someone with respect even when I’m having a rough day, it usually changes something in me too.\",\"For me, the biggest message here is that I don’t always have to wait until I feel better before I start acting better. Sometimes the action has to come first. If I keep making better choices and treating people the way I want to be treated, my mindset can eventually catch up. That feels like a much more realistic way to keep growing, one decision at a time.\"]', excerpt='Sometimes I’m doing better than I give myself credit for. The action can come first, and my mindset can catch up.', status='published', published_at='2026-08-30', featured=1 WHERE slug='doing-better-than-i-feel';
UPDATE posts SET body='[\"This reminds me that moving forward doesn’t mean pretending my past never happened. There are choices I’ve made, people I’ve hurt, and situations I wish I could go back and handle differently. I can acknowledge those things and take responsibility for them without letting guilt become the thing that defines me.\",\"For a long time, it can be easy to get stuck replaying old mistakes and thinking about what should have been different. But there comes a point where constantly looking backward starts taking energy away from the life I’m trying to build now. I can’t change what already happened, but I can learn from it, make things right where I’m able to, and make better choices going forward.\",\"To me, recovery is giving myself the chance to become someone different through my actions, not just my intentions. I want to focus more on where I’m headed, the goals I still have, and the kind of person I want to be. My past will always be part of my story, but it doesn’t have to be the ending.\"]', excerpt='I can take responsibility for what happened without letting guilt become the thing that defines me.', status='published', published_at='2026-08-29', featured=0 WHERE slug='dont-look-back';
UPDATE posts SET body='[\"This makes me think about how even the parts of my past that I’m not proud of can still have some purpose. If sharing what I’ve been through helps someone else feel less alone or gives them a little hope, then those experiences aren’t completely wasted. I can’t change where I’ve been, but I can use it to help someone else find a way forward.\"]', excerpt='Even the parts of my past I’m not proud of can have some purpose if they help someone else find a way forward.', status='published', published_at='2026-08-28', featured=0 WHERE slug='lightening-the-burden';
UPDATE posts SET body='[\"This reminds me that recovery isn’t just about what I can get from it. A big part of staying on the right path is being willing to give back, help other people, and use what I’ve learned for something bigger than myself. I think there’s a different kind of strength that comes from being useful to someone else.\"]', excerpt='Recovery isn’t just about what I can get from it. There’s a different kind of strength in being useful to someone else.', status='published', published_at='2026-08-26', featured=0 WHERE slug='giving-it-away';
UPDATE posts SET body='[\"This reminds me that I don’t have to stay trapped by the things I’ve done in the past. Making amends won’t erase what happened, but it gives me a chance to take responsibility and move forward differently. For me, real freedom means facing the damage I caused, doing what I can to make it right, and not letting my past keep deciding who I am today.\"]', excerpt='Making amends won’t erase what happened, but it gives me a chance to take responsibility and move forward differently.', status='published', published_at='2026-08-25', featured=0 WHERE slug='freedom-from-the-wreckage';
UPDATE posts SET body='[\"This is Forward From Here, a brand new site that’s just getting started. Things will be up and running here shortly.\"]', excerpt='This is Forward From Here, a brand new site that’s just getting started.', status='draft', published_at=NULL, featured=0 WHERE slug='coming-soon';
