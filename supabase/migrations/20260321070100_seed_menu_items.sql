-- Seed initial menu items from app static data
INSERT INTO public.menu_items (id, name, price, category, available, image, calories, protein, fats, is_veg, is_daily_special, description)
VALUES
  -- BREAKFAST (12 items)
  ('b1', 'Masala Dosa', 50, 'breakfast', true, 'https://images.unsplash.com/photo-1668236543090-82eb5eace6d8?w=400&h=300&fit=crop&q=80', 250, 6, 8, true, false, 'Crispy dosa with potato masala'),
  ('b2', 'Idli Sambar', 35, 'breakfast', true, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop&q=80', 180, 5, 3, true, false, 'Steamed rice cakes with sambar'),
  ('b3', 'Poha', 30, 'breakfast', true, 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&h=300&fit=crop&q=80', 200, 4, 5, true, false, 'Flattened rice with peanuts & spices'),
  ('b4', 'Upma', 30, 'breakfast', true, 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop&q=80', 220, 5, 6, true, false, 'Semolina cooked with vegetables'),
  ('b5', 'Aloo Paratha', 45, 'breakfast', true, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop&q=80', 300, 7, 12, true, false, 'Stuffed potato flatbread with curd'),
  ('b6', 'Bread Omelette', 40, 'breakfast', true, 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400&h=300&fit=crop&q=80', 280, 14, 15, false, false, 'Fluffy omelette with toasted bread'),
  ('b7', 'Vada Pav', 25, 'breakfast', true, 'https://images.unsplash.com/photo-1606491956689-2ea866880049?w=400&h=300&fit=crop&q=80', 290, 5, 14, true, true, 'Mumbai-style spicy potato fritter burger'),
  ('b8', 'Medu Vada', 35, 'breakfast', true, 'https://images.unsplash.com/photo-1626776876729-bab4369a5a5a?w=400&h=300&fit=crop&q=80', 240, 8, 10, true, false, 'Crispy lentil donuts with chutney'),
  ('b9', 'Puri Bhaji', 45, 'breakfast', true, 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop&q=80', 350, 8, 16, true, false, 'Fried bread with spiced potato curry'),
  ('b10', 'Egg Bhurji', 40, 'breakfast', true, 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=400&h=300&fit=crop&q=80', 260, 16, 18, false, false, 'Spiced scrambled eggs Indian style'),
  ('b11', 'Curd Rice', 30, 'breakfast', true, 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop&q=80', 180, 5, 4, true, false, 'Cool yogurt rice with tempering'),
  ('b12', 'Rava Dosa', 45, 'breakfast', true, 'https://images.unsplash.com/photo-1668236543090-82eb5eace6d8?w=400&h=300&fit=crop&q=80', 230, 5, 9, true, false, 'Crispy semolina dosa with onions'),

  -- LUNCH (14 items)
  ('l1', 'Veg Thali', 90, 'lunch', true, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop&q=80', 550, 15, 18, true, true, 'Complete meal with roti, rice, dal, sabzi'),
  ('l2', 'Chicken Biryani', 120, 'lunch', true, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop&q=80', 450, 25, 15, false, false, 'Aromatic rice with spiced chicken'),
  ('l3', 'Paneer Butter Masala', 100, 'lunch', true, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop&q=80', 380, 18, 22, true, false, 'Cottage cheese in rich tomato gravy'),
  ('l4', 'Dal Rice', 60, 'lunch', true, 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop&q=80', 350, 12, 8, true, false, 'Yellow dal with steamed rice'),
  ('l5', 'Chole Bhature', 70, 'lunch', true, 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop&q=80', 450, 14, 20, true, false, 'Spicy chickpeas with fried bread'),
  ('l6', 'Rajma Chawal', 65, 'lunch', true, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop&q=80', 400, 15, 10, true, false, 'Kidney bean curry with rice'),
  ('l7', 'Egg Curry Rice', 75, 'lunch', true, 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=400&h=300&fit=crop&q=80', 380, 18, 14, false, false, 'Spiced egg curry with steamed rice'),
  ('l8', 'Chicken Fried Rice', 100, 'lunch', true, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop&q=80', 420, 22, 16, false, false, 'Wok-tossed rice with chicken & veggies'),
  ('l9', 'Veg Pulao', 60, 'lunch', true, 'https://images.unsplash.com/photo-1536304993881-460e97feca79?w=400&h=300&fit=crop&q=80', 320, 8, 10, true, false, 'Fragrant rice with mixed vegetables'),
  ('l10', 'Pav Bhaji', 60, 'lunch', true, 'https://images.unsplash.com/photo-1606491956689-2ea866880049?w=400&h=300&fit=crop&q=80', 350, 10, 14, true, false, 'Spiced mashed veggies with butter pav'),
  ('l11', 'Mutton Curry Rice', 150, 'lunch', true, 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=400&h=300&fit=crop&q=80', 520, 30, 22, false, false, 'Slow-cooked mutton in rich gravy'),
  ('l12', 'Kadhi Chawal', 55, 'lunch', true, 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop&q=80', 340, 10, 12, true, false, 'Yogurt curry with pakoras and rice'),
  ('l13', 'Butter Chicken', 130, 'lunch', true, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop&q=80', 490, 28, 24, false, true, 'Creamy tomato chicken with naan'),
  ('l14', 'Aloo Gobi', 65, 'lunch', true, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop&q=80', 280, 7, 12, true, false, 'Spiced potato & cauliflower dry curry'),

  -- SNACKS (14 items)
  ('s1', 'Samosa', 15, 'snacks', true, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop&q=80', 150, 3, 8, true, false, 'Crispy pastry with potato filling'),
  ('s2', 'Pani Puri', 30, 'snacks', true, 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=400&h=300&fit=crop&q=80', 120, 2, 4, true, false, '6 pieces of tangy water-filled puris'),
  ('s3', 'French Fries', 50, 'snacks', true, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop&q=80', 320, 4, 17, true, false, 'Crispy golden potato fries'),
  ('s4', 'Pakora', 40, 'snacks', true, 'https://images.unsplash.com/photo-1606191182571-459bff764cd7?w=400&h=300&fit=crop&q=80', 280, 5, 14, true, false, 'Vegetable fritters with tamarind chutney'),
  ('s5', 'Dahipuri', 35, 'snacks', true, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop&q=80', 180, 4, 6, true, false, 'Sweet yogurt puri with spices'),
  ('s6', 'Bhel Puri', 25, 'snacks', true, 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&h=300&fit=crop&q=80', 200, 3, 5, true, false, 'Puffed rice mix with tamarind sauce'),
  ('s7', 'Vada Combo', 60, 'snacks', true, 'https://images.unsplash.com/photo-1626776876729-bab4369a5a5a?w=400&h=300&fit=crop&q=80', 350, 6, 16, true, false, '3 medu vadas with sambhar & chutney'),
  ('s8', 'Spring Rolls', 50, 'snacks', true, 'https://images.unsplash.com/photo-1609501676725-7186f017a4b0?w=400&h=300&fit=crop&q=80', 250, 4, 10, true, false, 'Crispy vegetable spring rolls with sauce'),
  ('s9', 'Corn Chat', 40, 'snacks', true, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop&q=80', 180, 3, 6, true, false, 'Sweet corn with spices & pomegranate'),
  ('s10', 'Chikhalwali', 45, 'snacks', true, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop&q=80', 220, 5, 8, true, false, 'Steamed lentil cake with tamarind sauce'),
  ('s11', 'Momos', 50, 'snacks', true, 'https://images.unsplash.com/photo-1609501676725-7186f017a4b0?w=400&h=300&fit=crop&q=80', 280, 8, 9, true, false, 'Asian-style vegetable dumplings'),
  ('s12', 'Cheese Fries', 70, 'snacks', true, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop&q=80', 400, 6, 22, true, false, 'French fries loaded with melted cheese'),
  ('s13', 'Baked Samosa', 20, 'snacks', true, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop&q=80', 140, 3, 6, true, false, 'Healthier baked samosa variant'),
  ('s14', 'Veggie Sticks', 30, 'snacks', true, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop&q=80', 100, 2, 3, true, false, 'Seasonal vegetables with ranch dip'),

  -- BEVERAGES (8 items)
  ('bv1', 'Masala Chai', 20, 'beverages', true, 'https://images.unsplash.com/photo-1597318160423-e06c9a3bf39a?w=400&h=300&fit=crop&q=80', 80, 1, 2, true, false, 'Traditional spiced Indian tea'),
  ('bv2', 'Coffee', 25, 'beverages', true, 'https://images.unsplash.com/photo-1559056199-641a0ac8b3f3?w=400&h=300&fit=crop&q=80', 100, 1, 3, true, false, 'Hot brewed coffee with milk'),
  ('bv3', 'Fresh Orange Juice', 40, 'beverages', true, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=300&fit=crop&q=80', 120, 1, 0, true, false, 'Freshly squeezed orange juice'),
  ('bv4', 'Mango Lassi', 50, 'beverages', true, 'https://images.unsplash.com/photo-1605252585420-b6f2bf26ebf6?w=400&h=300&fit=crop&q=80', 180, 4, 6, true, false, 'Yogurt-based mango smoothie'),
  ('bv5', 'Iced Coffee', 35, 'beverages', true, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop&q=80', 120, 1, 4, true, false, 'Chilled coffee with ice & milk'),
  ('bv6', 'Watermelon Juice', 35, 'beverages', true, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=300&fit=crop&q=80', 100, 0, 0, true, false, 'Fresh seasonal watermelon juice'),
  ('bv7', 'Sweet Lassi', 40, 'beverages', true, 'https://images.unsplash.com/photo-1608534887258-13d86c2c5f97?w=400&h=300&fit=crop&q=80', 150, 3, 5, true, false, 'Classic sweet yogurt drink'),
  ('bv8', 'Buttermilk (Chaach)', 20, 'beverages', true, 'https://images.unsplash.com/photo-1608534887258-13d86c2c5f97?w=400&h=300&fit=crop&q=80', 80, 2, 2, true, false, 'Refreshing spiced buttermilk')
ON CONFLICT (id) DO NOTHING;
