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
    const liked = new Set();
    const replies = {
      r1: 'Thanks, Maya. Showing package size directly on the listing would make that easier to find.',
      r2: 'Thanks, Jordan. We’ll use this example to show why clear package photos matter.',
      r3: 'Thanks, Devon. Package size and batch details are helpful topics to follow up on.',
      r4: 'Glad the label photo helped, Avery.',
      r5: 'Thanks, Priya. A back-label photo would be a useful addition.',
      r6: 'Thanks, Sam. A visible update date would make the listing clearer.'
    };
    const filter = document.getElementById('sample-product-filter');
    const period = document.getElementById('sample-review-period');
    for (const product of products) {
      const option = make('option', product);
      option.value = product;
      filter.append(option);
    }
    if (products.includes(params.get('product'))) filter.value = params.get('product');
    if (Object.hasOwn(periods, params.get('period'))) period.value = params.get('period');
    const back = document.querySelector('#retailer-community-demo a[href="./partner-demo.html#community"]');
    const render = () => {
      if (back) back.href = './partner-demo.html?' + new URLSearchParams({ period:period.value }) + '#community';
      const matches = inPeriod(period.value).filter(review => !filter.value || review.product === filter.value);
      document.getElementById('sample-feed-count').textContent = matches.length + ' fictional reviews';
      community.replaceChildren();
      for (const review of matches) {
        const card = make('article', '');
        card.className = 'bud-community-card sample-post';
        card.id = review.id;
        const badge = communityUI.avatar(review.member);
        const header = make('div', '');
        header.className = 'sample-post-header';
        const identity = make('div', '');
        identity.append(make('strong', review.member), make('small', 'Fictional member · ' + review.days + 'd ago'));
        header.append(badge, identity);
        const actions = make('div', '');
        actions.className = 'sample-post-actions';
        const like = make('button', '');
        like.type = 'button';
        like.className = 'off';
        const baseLikes = Math.max(1, 13 - review.days);
        const setLikeCount = communityUI.reaction(like, 'heart', count => 'Like review by ' + review.member + ' · ' + count, baseLikes);
        const syncLike = () => {
          const active = liked.has(review.id);
          like.setAttribute('aria-pressed', String(active));
          setLikeCount(baseLikes + Number(active));
        };
        like.addEventListener('click', () => {
          if (liked.has(review.id)) liked.delete(review.id);
          else liked.add(review.id);
          syncLike();
        });
        syncLike();
        const reply = make('button', '');
        communityUI.reaction(reply, 'comment', count => 'Comments · ' + count, 1);
        reply.type = 'button';
        reply.className = 'off';
        const thread = make('div', '');
        thread.id = 'sample-thread-' + review.id;
        thread.className = 'sample-thread';
        thread.hidden = true;
        thread.append(make('strong', 'Lakefront Demo Dispensary · Fictional reply'), make('p', replies[review.id]));
        reply.setAttribute('aria-controls', thread.id);
        reply.setAttribute('aria-expanded', 'false');
        reply.addEventListener('click', () => {
          thread.hidden = !thread.hidden;
          reply.setAttribute('aria-expanded', String(!thread.hidden));
        });
        actions.append(reply, like);
        const topic = make('p', 'Feedback topic · ' + review.theme);
        topic.className = 'small';
        card.append(header, make('h4', review.product + ' · ' + review.rating + '/5'), make('p', review.text), topic, actions, thread);
        community.append(card);
      }
    };
    filter.addEventListener('change', render);
    period.addEventListener('change', render);
    render();
  }
  if (dashboard) {
    const period = document.getElementById('period');
    if (Object.hasOwn(periods, params.get('period'))) {
      period.value = params.get('period');
      period.dispatchEvent(new Event('change'));
    }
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
