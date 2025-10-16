document.getElementById('upload-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const fileInput = document.getElementById('file-upload');
    const urlInput = document.getElementById('url-upload');
    const imagePreview = document.getElementById('image-preview');
    const resultsContainer = document.getElementById('results');

    resultsContainer.innerHTML = '<p>Loading...</p>';
    imagePreview.innerHTML = '';

    let formData = new FormData();
    let imageUrl = '';

    if (fileInput.files.length > 0) {
        formData.append('file', fileInput.files[0]);
        imageUrl = URL.createObjectURL(fileInput.files[0]);
    } else if (urlInput.value) {
        try {
            const response = await fetch(urlInput.value);
            const blob = await response.blob();
            formData.append('file', blob, 'image.jpg');
            imageUrl = urlInput.value;
        } catch (error) {
            resultsContainer.innerHTML = '<p>Error fetching image from URL.</p>';
            return;
        }
    } else {
        resultsContainer.innerHTML = '<p>Please select a file or enter an image URL.</p>';
        return;
    }

    if (imageUrl) {
        const img = document.createElement('img');
        img.src = imageUrl;
        imagePreview.appendChild(img);
    }

    try {
        const response = await fetch('http://127.0.0.1:5000/api/search', {
            method: 'POST',
            body: formData
        });

        resultsContainer.innerHTML = '';

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const results = await response.json();

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p>No similar products found.</p>';
        } else {
            results.forEach(result => {
                const item = document.createElement('div');
                item.classList.add('result-item');

                const img = document.createElement('img');
                img.src = result.product.image_url;
                item.appendChild(img);

                const name = document.createElement('p');
                name.textContent = result.product.name;
                item.appendChild(name);

                const similarity = document.createElement('p');
                similarity.textContent = `Similarity: ${(result.similarity * 100).toFixed(2)}%`;
                item.appendChild(similarity);

                resultsContainer.appendChild(item);
            });
        }
    } catch (error) {
        resultsContainer.innerHTML = `<p>An error occurred: ${error.message}</p>`;
    }
});