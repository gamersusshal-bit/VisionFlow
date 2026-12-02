# Category placeholder photos (Higgsfield `seedream_5_5`, 16:9, 1.5 credits each)

Rendered 2 Dec 2026. `template.py`'s `fetch_category_images()` downloads them using these job ids. The cloudfront URL pattern is `hf_20261202_<time>_<job id>.png`.

| cat | job id _ time | prompt (all end with "no text, no logos") |
|---|---|---|
| cake | 7c7b6677-f675-452c-968a-4b6621b3d2e8_231033 | homemade two-tier custom celebration cake with fresh flowers and cupcakes, marble counter, Indian home kitchen |
| dessert | ee116543-72a3-406e-8af3-938054a6fdf1_230927 | fudgy brownies, NY cheesecake slice, tiramisu jars, rustic wooden table |
| choc | 663e0e28-b3e2-47f6-9d05-7d5d2d364cd3_230927 | handmade chocolates and truffles in an open gift box, rose petals, dark moody |
| crochet | a9ce22d1-db5e-4a48-b7d5-ea2e373150c0_231034 | crochet amigurumi toys, bag charms, yarn basket, pastel linen |
| resin | a3823a17-ae54-4499-97b6-6dd4d2e83a2c_231034 | preserved-flower resin frame, ocean resin coasters, resin keychain, white table |
| ethnic | 491759b4-eddc-4cf2-aeb7-7b4afbc87d1e_231034 | folded silk sarees with zari borders and pastel kurta sets on a wooden rack, boutique |
| pet | 7d6028f1-5b98-4ae4-8b1f-b77b5580ad2c_231119 | gourmet dog treats in glass jars, golden retriever blurred behind |
| pickle | b0ba49db-d553-49e6-8669-9b18c2ba2a93_230927 | South Indian mango and lemon pickles in jars and bharanis, chillies, curry leaves, banana leaf |
| candle | 0cf9e896-1d25-4002-84eb-fd23286d5017_231118 | lit soy candles in amber jars and terracotta pots, dried flowers, cozy shelf |
| jewel | 3f627858-1bc6-4c64-af24-cb0fe5200520_230927 | 925 silver earrings, oxidised jhumkas, beaded necklaces on beige fabric |
| meal | f1d17f21-b19a-4af9-88d9-25db1aa8eed2_231119 | homemade South Indian thali in steel bowls on a banana leaf, overhead |
| craft | 726f2cfd-a4f1-4e3b-b6fa-f395782d2b11_231118 | embroidery hoop, macrame wall hanging, clay pottery bowls, studio table |
| cafe | feb46b38-f157-49a5-b32f-8ccd0924f7c0_231158 | cozy independent Bangalore cafe interior, wooden tables, plants, latte and pastries |
| snack | 2b03f02e-b314-45b2-baaf-95529a397ba3_231158 | overloaded chocolate waffles and steamed/fried momos with red chutney |

To add a category: generate a new image, add its theme to `THEMES` and its id to `IMGS` in `template.py`.
