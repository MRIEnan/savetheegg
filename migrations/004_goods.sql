-- দোকান আর মিশন। own: কেনা জিনিস ["net:bet"], wear: এখন যা পরা {"net":"bet"}, tasks: মিশনের হিসাব (game/js/goods.js দেখো)
alter table players add column own jsonb not null default '[]', add column wear jsonb not null default '{}', add column tasks jsonb not null default '{}';
