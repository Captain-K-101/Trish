-- PostGIS helper functions for user location management

-- Function to update user location
-- Uses ST_MakePoint and ST_SetSRID (recommended approach for PostGIS)
CREATE OR REPLACE FUNCTION update_user_location(user_id UUID, longitude FLOAT, latitude FLOAT)
RETURNS void AS $$
BEGIN
  UPDATE users 
  SET location = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to create user with location (for onboarding)
CREATE OR REPLACE FUNCTION create_user_with_location(
  user_email VARCHAR,
  user_password VARCHAR,
  user_name VARCHAR,
  user_age INTEGER,
  user_bio TEXT,
  user_images TEXT[],
  user_interests TEXT[],
  user_preferences JSONB,
  longitude FLOAT,
  latitude FLOAT,
  user_gender VARCHAR DEFAULT NULL,
  user_orientation VARCHAR DEFAULT NULL,
  user_date_of_birth DATE DEFAULT NULL,
  user_relationship_goals VARCHAR DEFAULT NULL,
  user_education_level VARCHAR DEFAULT NULL,
  user_occupation VARCHAR DEFAULT NULL,
  user_height_cm INTEGER DEFAULT NULL,
  user_languages TEXT[] DEFAULT NULL,
  user_lifestyle JSONB DEFAULT NULL
)
RETURNS users AS $$
DECLARE
  new_user users;
BEGIN
  INSERT INTO users (
    email, password, name, age, bio, images, interests, preferences, location,
    gender, orientation, date_of_birth, relationship_goals, education_level,
    occupation, height_cm, languages, lifestyle
  )
  VALUES (
    user_email, user_password, user_name, user_age, user_bio, user_images, 
    user_interests, user_preferences,
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326),
    user_gender, user_orientation, user_date_of_birth, user_relationship_goals,
    user_education_level, user_occupation, user_height_cm, user_languages, user_lifestyle
  )
  RETURNING * INTO new_user;
  
  RETURN new_user;
END;
$$ LANGUAGE plpgsql;

