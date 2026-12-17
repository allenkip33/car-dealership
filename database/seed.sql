-- Sample cars so the site has something to show. Prices and details are made up.
-- Does nothing when there are already cars.
insert into cars (make, model, year, body, price, mileage_km, fuel, transmission, color_name, color_hex, description)
select * from (values
  ('Toyota',     'Corolla',   2021, 'sedan',     1890000, 42000, 'Petrol', 'Automatic', 'Pearl white',  '#e9e4d8', 'One owner, full service history. New front tyres fitted this year.'),
  ('Mazda',      'CX-5',      2022, 'suv',       2790000, 31000, 'Petrol', 'Automatic', 'Deep red',     '#7d1420', 'Leather seats, reversing camera and roof rails.'),
  ('Volkswagen', 'Golf',      2020, 'hatchback', 1650000, 58000, 'Diesel', 'Manual',    'Slate blue',   '#35506b', 'Economical on long drives. Two keys and the original handbook.'),
  ('BMW',        '4 Series',  2021, 'coupe',     3690000, 27000, 'Petrol', 'Automatic', 'Graphite',     '#3a3c40', 'Sports seats, adaptive cruise control and heated steering wheel.'),
  ('Ford',       'Ranger',    2023, 'pickup',    3450000, 19000, 'Diesel', 'Automatic', 'Burnt copper', '#a2501f', 'Double cab with tow bar and load-bed liner.'),
  ('Honda',      'Accord',    2019, 'sedan',     1590000, 76000, 'Hybrid', 'Automatic', 'Forest green', '#23402f', 'Hybrid saloon with a large boot. Serviced last month.')
) as sample
where not exists (select 1 from cars);
