(() => {
  const reviews = [
    { id:'r1', days:2, member:'Maya R.', product:'Blue Dream', rating:4, theme:'Package information', text:'The label was easy to read. I’d like to see the package size on the listing, too.' },
    { id:'r2', days:4, member:'Jordan T.', product:'Citrus Haze', rating:5, theme:'Product photos', text:'The package photo helped me recognize the item at the counter.' },
    { id:'r3', days:6, member:'Devon K.', product:'Blue Dream', rating:3, theme:'Package information', text:'It took a few taps to find the package size and batch details.' },
    { id:'r4', days:12, member:'Avery L.', product:'Blue Dream', rating:5, theme:'Product photos', text:'I appreciated the close-up of the label in the listing.' },
    { id:'r5', days:21, member:'Priya S.', product:'Citrus Haze', rating:4, theme:'Product photos', text:'A second photo of the back label would make comparison easier.' },
    { id:'r6', days:64, member:'Sam B.', product:'Citrus Haze', rating:3, theme:'Availability information', text:'I wanted a clearer indication of when the listing was last updated.' }
  ];
  const periods = { '7':7, '30':30, ytd:333 };
  const products = [...new Set(reviews.map(review => review.product))];
  const community = document.getElementById('sample-community-feed');
  const dashboard = document.getElementById('sample-product-insights');
  const make = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const inPeriod = period => reviews.filter(review => review.days < periods[period]);
  const params = new URLSearchParams(location.search);
  if (community) {
    const filter = document.getElementById('sample-product-filter');
    const period = document.getElementById('sample-review-period');
    for (const product of products) {
      const option = make('option', product);
      option.value = product;
      filter.append(option);
    }
    if (products.includes(params.get('product'))) filter.value = params.get('product');
    if (Object.hasOwn(periods, params.get('period'))) period.value = params.get('period');
    const render = () => {
      const matches = inPeriod(period.value).filter(review => !filter.value || review.product === filter.value);
      document.getElementById('sample-feed-count').textContent = matches.length + ' fictional reviews';
      community.replaceChildren();
      for (const review of matches) {
        const card = make('article', '');
        card.className = 'bud-community-card';
        card.id = review.id;
        const badge = make('span', review.member.split(' ').map(part => part[0]).join(''));
        badge.className = 'sample-avatar';
        badge.setAttribute('aria-hidden', 'true');
        const header = make('div', '');
        header.append(badge, make('strong', review.member), make('span', ' · Fictional member · ' + review.days + 'd ago'));
        const details = make('details', '');
        details.append(make('summary', 'Read review'), make('p', review.text), make('p', 'Feedback topic: ' + review.theme));
        card.append(header, make('h3', review.product + ' · ' + review.rating + '/5'), details);
        community.append(card);
      }
    };
    filter.addEventListener('change', render);
    period.addEventListener('change', render);
    render();
  }
  if (dashboard) {
    const period = document.getElementById('period');
    const render = () => {
      dashboard.replaceChildren();
      const sample = inPeriod(period.value);
      for (const product of products) {
        const matches = sample.filter(review => review.product === product);
        if (!matches.length) continue;
        const average = matches.reduce((total, review) => total + review.rating, 0) / matches.length;
        const topics = [...new Set(matches.map(review => review.theme))].map(topic =>
          topic + ' (' + matches.filter(review => review.theme === topic).length + ')');
        const card = make('section', '');
        card.className = 'card';
        const link = make('a', 'Open ' + product + ' reviews');
        link.href = './index.html?' + new URLSearchParams({ product, period:period.value }) + '#retailer-community-demo';
        card.append(make('h3', product), make('p', matches.length + ' sample reviews · ' + average.toFixed(1) + '/5 average'), make('p', topics.join(' · ')), link);
        dashboard.append(card);
      }
    };
    period.addEventListener('change', render);
    render();
  }
})();
