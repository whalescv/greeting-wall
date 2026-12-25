-- Run this in the existing project's SQL Editor only if schema.sql was already applied.
-- No greetings or permissions are changed.
begin;
alter table public.greetings drop constraint if exists greetings_card_template_check;
alter table public.greetings add constraint greetings_card_template_check check (card_template in ('evergreen','ivory','wine','tree','candy','midnight','holly','retro','nativity','frost'));
commit;
