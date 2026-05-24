-- Migration: update topics to knowledge-sharing set + add donation_link
-- Run this in your Supabase SQL editor if the DB was already deployed

-- 1. Migrate old topic values to closest new ones
UPDATE public.events SET topic = 'story'   WHERE topic IN ('session', 'creative', 'social');
UPDATE public.events SET topic = 'mindset' WHERE topic = 'wellness';
-- 'tech' and 'career' stay the same

-- 2. Drop old check constraint and add new one
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_topic_check;
ALTER TABLE public.events ADD CONSTRAINT events_topic_check
  CHECK (topic IN ('story', 'career', 'tech', 'language', 'money', 'mindset', 'other'));

-- 3. Remove price/currency columns, add donation_link
ALTER TABLE public.events DROP COLUMN IF EXISTS price;
ALTER TABLE public.events DROP COLUMN IF EXISTS currency;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS donation_link text;
