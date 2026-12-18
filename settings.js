function filterCategory(category) {
    const items = document.querySelectorAll('.item');
    
    items.forEach(item => {
      // Show item if 'all' is selected or if its data-category matches
      if (category === 'all' || item.getAttribute('data-category') === category) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    });
  }