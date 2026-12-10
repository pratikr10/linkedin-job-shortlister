export const resultsSelector = '[componentkey="SearchResultsMainContent"]';
export const cardSelector = '[role="button"][componentkey^="job-card-component-ref-"]';

export function jobSearch(page) {
  const results = page.locator(resultsSelector);

  return {
    search: page.getByRole('search').getByTestId('typeahead-input'),
    jobs: page.getByText('Jobs', { exact: true }).and(page.locator('label')),
    datePosted: page.locator('[aria-label="Filter by Date posted"] label'),
    postingWindow: (name) => page.locator('[data-component-type="LazyColumn"]').getByText(name, { exact: true }),
    showResults: page.getByRole('link', { name: 'Show results', exact: true }),
    results,
    cards: results.locator(cardSelector),
    cardFor: (id) => results.locator(`[role="button"][componentkey="job-card-component-ref-${id}"]`),
    empty: page.getByText(/^(?:No (?:matching )?(?:jobs|results) found\b|No results for\b)/i),
    back: page.getByRole('button', { name: 'Back to results list', exact: true }),
    nextPage: results.getByTestId('pagination-controls-next-button-visible'),
    detailsFor: (id) => page.locator('[data-sdui-screen$=".SemanticJobDetails"]').filter({
      has: page.locator(`a[href*="/jobs/view/${id}/"]`),
      // The title can change while sections of the previous job are still mounted.
      hasNot: page.locator(`[componentkey^="JobDetails_AboutTheCompany_"]:not([componentkey="JobDetails_AboutTheCompany_${id}"])`),
    }),
  };
}
