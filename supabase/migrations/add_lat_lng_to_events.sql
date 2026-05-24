-- Migration: add lat/lng columns to events table
-- Run this if the events table was created before these columns were added to schema.sql
alter table public.events
  add column if not exists lat double precision,
  add column if not exists lng double precision;
