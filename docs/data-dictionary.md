# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-06, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | ; PK | Unique ID of the submitted answer. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON DELETE CASCADE; UNIQUE (uq_answer_once) | Player who submitted the answer. |
| `question_id` | integer | no |  | ; FK REFERENCES questions(question_id) ON DELETE CASCADE; FK FOREIGN KEY (question_id, choice_index) REFERENCES question_choices(question_id, choice_index) ON DELETE CASCADE; UNIQUE (uq_answer_once) | Question that the player answered. |
| `choice_index` | smallint | no |  | ; FK FOREIGN KEY (question_id, choice_index) REFERENCES question_choices(question_id, choice_index) ON DELETE CASCADE; CHECK (ck_answers_choice_index_not_negative) | Index of the selected answer choice. |
| `is_correct` | boolean | no |  |  | Shows whether the submitted answer is correct. |
| `submitted_at` | timestamp with time zone | no | `now()` |  | Date and time when the answer was submitted. |

### `beneficial_items`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `equipment_id` | integer | no |  | ; PK; FK REFERENCES equipment(equipment_id) ON UPDATE CASCADE ON DELETE CASCADE | Equipment ID linked to this beneficial item. |
| `benefit_kind` | character varying(12) | no |  | ; CHECK (ck_beneficial_items_kind_valid) | Type of benefit, such as coins, stealth, or loot box. |
| `amount` | integer | no |  | ; CHECK (ck_beneficial_items_amount_nonnegative) | Amount of benefit given by the item. |

### `buff_items`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `equipment_id` | integer | no |  | ; PK; FK REFERENCES equipment(equipment_id) ON DELETE CASCADE | Equipment ID linked to this buff item. |
| `effect_type` | character varying(20) | no |  | ; CHECK (ck_buff_items_effect_type_valid) | Type of effect applied by the buff. |
| `modifier` | numeric | no |  | ; CHECK (ck_buff_items_modifier_positive) | Value used to increase or change the effect. |
| `duration_questions` | smallint | no |  | ; CHECK (ck_buff_items_duration_positive) | Number of questions the buff effect lasts. |

### `defense_items`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `equipment_id` | integer | no |  | ; PK; FK REFERENCES equipment(equipment_id) ON DELETE CASCADE | Equipment ID linked to this defense item. |
| `max_charges` | smallint | no | `1` | ; CHECK (ck_defense_items_max_charges_positive) | Maximum number of times the item can be used. |
| `blocks_kind` | character varying(12) | no |  | ; CHECK (ck_defense_items_blocks_kind_valid) | Type of attack the item can block. |

### `equipment`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `equipment_id` | integer | no | auto number | ; PK | Unique ID of the equipment item. |
| `name` | character varying(40) | no |  | ; UNIQUE (equipment_name_key) | Name of the equipment item. |
| `equipment_type` | character varying(12) | no |  | ; CHECK (ck_equipment_type_valid) | Category of equipment, such as beneficial, defense, buff, sabotage, or special. |
| `price` | integer | no |  | ; CHECK (ck_equipment_price_nonnegative) | Number of coins needed to buy the item. |
| `sell_value` | integer | no |  | ; CHECK (ck_equipment_sell_value_nonnegative) | Number of coins received when selling the item. |

### `inventory_items`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `item_id` | integer | no | auto number | ; PK | Unique ID of the inventory record. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON DELETE CASCADE; UNIQUE (uq_inventory_one_item_per_slot) | Player who owns the inventory item. |
| `equipment_id` | integer | no |  | ; FK REFERENCES equipment(equipment_id) ON DELETE RESTRICT | Equipment item stored in the player's inventory. |
| `slot_no` | smallint | no |  | ; UNIQUE (uq_inventory_one_item_per_slot); CHECK (ck_inventory_items_slot_no_1_to_3) | Inventory slot number, from 1 to 3. |
| `acquired_at` | timestamp with time zone | no | `now()` |  | Date and time when the item was acquired. |
| `armed_at` | timestamp with time zone | yes |  |  | Date and time when the item was equipped or armed; null if not armed. |
| `charges_left` | smallint | no | `1` | ; CHECK (ck_inventory_items_charges_left_not_negative) | Number of remaining uses or charges for the item. |

### `players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `player_id` | integer | no | auto number | ; PK | Unique ID of the player record. |
| `session_id` | integer | no |  | ; FK REFERENCES sessions(session_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (uq_one_seat); UNIQUE (uq_player_nickname) | Game session joined by the player. |
| `user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT; UNIQUE (uq_one_seat) | Account associated with the player. |
| `nickname` | character varying(20) | no |  | ; UNIQUE (uq_player_nickname) | Player's display name in the game session. |
| `coins` | integer | no | `0` | ; CHECK (ck_players_coins_not_negative) | Current number of coins owned by the player. |
| `stealth` | smallint | no | `100` | ; CHECK (ck_players_stealth_0_to_100) | Player's current stealth value, from 0 to 100. |
| `status` | character varying(10) | no | `'active'` | ; CHECK (ck_players_status_valid) | Current status of the player in the session. |
| `tier_id` | integer | no |  | ; FK REFERENCES vault_tiers(tier_id) ON UPDATE CASCADE ON DELETE RESTRICT | Vault tier currently assigned to the player. |
| `answered_in_tier` | smallint | no | `0` | ; CHECK (ck_players_answered_not_negative) | Number of questions answered in the current vault tier. |
| `final_score` | integer | no | `0` | ; CHECK (ck_players_final_score_not_negative) | Player's final game score. |
| `current_question_id` | integer | yes |  | FK REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE SET NULL | Question currently assigned to the player; null if none. |
| `question_served_at` | timestamp with time zone | yes |  |  | Date and time when the current question was served. |

### `question_choices`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no |  | ; PK; FK REFERENCES questions(question_id) ON DELETE CASCADE | Question associated with this answer choice. |
| `choice_index` | smallint | no |  | ; PK; CHECK (ck_question_choices_index_range) | Position or index of the answer choice. |
| `choice_text` | character varying(120) | no |  |  | Text displayed for this answer choice. |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `set_id` | integer | no | auto number | ; PK | Unique ID of the question set. |
| `host_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT | User account that created or owns the question set. |
| `title` | character varying(80) | no |  |  | Title of the question set. |
| `created_at` | timestamp with time zone | no | `now()` |  | Date and time when the question set was created. |
| `picture` | character varying(255) | yes |  |  | Optional image path or URL for the question set. |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | ; PK | Unique ID of the question. |
| `set_id` | integer | no |  | ; FK REFERENCES question_sets(set_id) ON DELETE CASCADE | Question set to which the question belongs. |
| `question_text` | character varying(500) | no |  |  | Text of the question. |
| `question_type` | character varying(20) | no |  | ; CHECK (ck_questions_type_known) | Type or format of the question. |
| `correct_index` | smallint | no |  | ; CHECK (ck_questions_correct_index_range) | Index of the correct answer choice. |
| `time_limit_sec` | smallint | no | `20` | ; CHECK (ck_questions_time_limit_positive) | Time limit for answering the question, in seconds. |

### `reward_offer_options`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `offer_id` | integer | no |  | ; PK; FK REFERENCES reward_offers(offer_id) ON DELETE CASCADE | Reward offer associated with this equipment option. |
| `option_index` | smallint | no |  | ; PK; CHECK (ck_reward_offer_options_index_1_to_3) | Position of the equipment option in the reward offer. |
| `equipment_id` | integer | no |  | ; FK REFERENCES equipment(equipment_id) ON DELETE RESTRICT | Equipment item included in the reward offer. |

### `reward_offers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `offer_id` | integer | no | auto number | ; PK | Unique ID of the reward offer. |
| `answer_id` | integer | no |  | ; FK REFERENCES answers(answer_id) ON DELETE CASCADE; UNIQUE (uq_reward_offer_answer) | Player answer that generated the reward offer. |
| `created_at` | timestamp with time zone | no | `now()` |  | Date and time when the reward offer was created. |
| `is_chosen` | boolean | no | `false` |  | Indicates whether the player has selected an option from the offer. |

### `sabotage_items`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `equipment_id` | integer | no |  | ; PK; FK REFERENCES equipment(equipment_id) ON UPDATE CASCADE ON DELETE CASCADE | Equipment ID linked to this sabotage item. |
| `sabotage_kind` | character varying(12) | no |  | ; CHECK (ck_sabotage_items_kind_valid) | Type of sabotage effect performed by the item. |
| `percent` | smallint | no |  | ; CHECK (ck_sabotage_items_percent_1_to_100) | Percentage value used by the sabotage effect. |

### `sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | ; PK | Unique ID of the game session. |
| `join_code` | character varying(6) | no |  | ; UNIQUE (sessions_join_code_key); CHECK (ck_sessions_join_code_format) | Six-character code used by players to join the session. |
| `set_id` | integer | no |  | ; FK REFERENCES question_sets(set_id) ON UPDATE CASCADE ON DELETE RESTRICT | Question set used for the game session. |
| `status` | character varying(10) | no | `'waiting'` | ; CHECK (ck_sessions_status_valid) | Current status of the game session. |
| `started_at` | timestamp with time zone | yes |  |  | Date and time when the session started. |
| `ended_at` | timestamp with time zone | yes |  |  | Date and time when the session ended. |
| `question_started_at` | timestamp with time zone | yes |  |  | Date and time when the current question started. |
| `current_position` | integer | yes |  |  | Current question position in the session. |

### `shop_listings`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `listing_id` | integer | no | auto number | ; PK | Unique ID of the shop listing. |
| `session_id` | integer | no |  | ; FK REFERENCES sessions(session_id) ON DELETE CASCADE; UNIQUE (uq_shop_one_listing_per_item) | Game session where the equipment is available for purchase. |
| `equipment_id` | integer | no |  | ; FK REFERENCES equipment(equipment_id) ON DELETE RESTRICT; UNIQUE (uq_shop_one_listing_per_item) | Equipment item offered in the session shop. |
| `stock` | smallint | no | `0` | ; CHECK (ck_shop_listings_stock_not_negative) | Number of units available for purchase. |

### `special_items`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `equipment_id` | integer | no |  | ; PK; FK REFERENCES equipment(equipment_id) ON DELETE CASCADE | Equipment ID linked to this special item. |
| `special_kind` | character varying(12) | no |  | ; CHECK (ck_special_items_kind_valid) | Type of special effect provided by the item. |

### `status_effects`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `effect_id` | integer | no | auto number | ; PK | Unique ID of the player's status effect. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON DELETE CASCADE | Player affected by the status effect. |
| `effect_type` | character varying(20) | no |  | ; CHECK (ck_status_effects_type_coin_multiplier_or_cursed) | Type of status effect applied to the player. |
| `magnitude` | numeric | no |  |  | Numeric value representing the strength of the effect. |
| `questions_left` | smallint | no |  | ; CHECK (ck_status_effects_questions_left_not_negative) | Number of questions remaining before the effect expires. |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | ; PK | Unique ID of the user account. |
| `school_id` | character varying(20) | no |  | ; UNIQUE (users_school_id_key) | Unique school identification number of the user. |
| `username` | character varying(30) | no |  | ; UNIQUE (users_username_key) | Unique username used to log in. |
| `email` | character varying(120) | no |  | ; UNIQUE (users_email_key) | User's email address. |
| `password_hash` | character varying(60) | yes |  |  | Hashed password used for authentication; null for accounts without a stored password. |
| `role` | character varying(10) | no | `'player'` | CHECK (ck_users_role_host_or_player);  | Access role assigned to the user, such as PLAYER, HOST, or ADMIN. |
| `full_name` | character varying(80) | no |  |  | Complete name of the user. |

### `vault_tiers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `tier_id` | integer | no | auto number | ; PK | Unique ID of the vault tier. |
| `tier_name` | character varying(10) | no |  | ; UNIQUE (vault_tiers_tier_name_key); CHECK (ck_vault_tiers_name_known) | Name of the vault tier. |
| `coin_multiplier` | numeric | no |  | ; CHECK (ck_vault_tiers_multiplier_positive) | Multiplier applied to coin rewards in this tier. |
| `stealth_penalty` | smallint | no |  | ; CHECK (ck_vault_tiers_penalty_not_negative) | Amount deducted from stealth when the tier's penalty applies. |
| `loot_rate` | numeric | no |  |  | Rate or probability used when calculating loot rewards. |
| `unlock_threshold` | smallint | no | `0` | ; CHECK (ck_vault_tiers_threshold_not_negative) | Minimum requirement needed to unlock the vault tier. |

