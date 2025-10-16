import os
import json
import numpy as np
from PIL import Image
from tensorflow.keras.applications.resnet50 import ResNet50, preprocess_input
from tensorflow.keras.preprocessing import image
from tensorflow.keras.models import Model
from sklearn.metrics.pairwise import cosine_similarity
from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf

# Disable GPU
tf.config.set_visible_devices([], 'GPU')

# Get the directory of the current script
script_dir = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)
CORS(app)

# Load the pre-trained ResNet50 model
base_model = ResNet50(weights='imagenet')
model = Model(inputs=base_model.input, outputs=base_model.get_layer('avg_pool').output)

# Load the pre-computed features
features_path = os.path.join(script_dir, 'data/features.npy')
product_features = np.load(features_path)

# Load the product data
products_path = os.path.join(script_dir, 'data/products.json')
with open(products_path, 'r') as f:
    products = json.load(f)

def extract_features(img, model):
    img = img.resize((224, 224))
    x = image.img_to_array(img)
    x = np.expand_dims(x, axis=0)
    x = preprocess_input(x)
    features = model.predict(x)
    return features.flatten()

@app.route('/api/search', methods=['POST'])
def search():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    try:
        img = Image.open(file.stream).convert("RGB")

        # Extract features from the uploaded image
        query_features = extract_features(img, model)

        # Calculate cosine similarity
        similarities = cosine_similarity([query_features], product_features)[0]

        # Get the top 5 most similar products
        top_5_indices = similarities.argsort()[-5:][::-1]

        results = []
        for i in top_5_indices:
            results.append({
                'product': products[i],
                'similarity': float(similarities[i])
            })

        return jsonify(results)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)