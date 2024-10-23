const { 
	autocomplete,
	AutocompletePlugin,
	AutocompleteComponents,
	getAlgoliaResults,
	getAlgoliaFacets,
} = window['@algolia/autocomplete-js'];

const { createLocalStorageRecentSearchesPlugin } = window[
    '@algolia/autocomplete-plugin-recent-searches'
];
var aisIndexName = algoliaShopify.config.index_prefix;
const { createQuerySuggestionsPlugin } = window[
	'@algolia/autocomplete-plugin-query-suggestions'
];

const is_collection_results_page = Boolean(
    // We want to match `/collections/handle` but only if handle != 'all'
    // window.location.pathname.match(
    //   /(^\/\w{2}\/|^\/|^\/\w{2}-\w{2}\/)collections\/(?!all$)([^/]+)[/]*$/
    // )
	window.location.pathname.match(/(^\/\w{2}\/|^\/|^\/\w{2}-\w{2}\/)collections\/(?!all)(.*)$/)
    /**
     * To match /collections/handle/handle-two links as well, please use
     * the following regex instead:
     */
    // window.location.pathname.match(/(^\/\w{2}\/|^\/|^\/\w{2}-\w{2}\/)collections\/(?!all)(.*)$/)
);


const searchMinChars = 3;
let AL_SITE_BASE_URL = 'https://www.oblist.com';
let AIS_SEARCH_PAGE = 'https://www.oblist.com/search?q=';
let AIS_COLLECTION_PAGE = 'https://www.oblist.com/collections/';
let AIS_COLLECTION_IDX_NAME = aisIndexName + 'collections' || 'shopify_theoblistcollections'; 
// const AL_PRODUCTS_IDX_NAME = 'shopify_theoblistproducts_date_asc_france_fr';

const current_locale = algoliaShopify.shopify.market.language.shop_locale.locale;
const current_market = algoliaShopify.shopify.market.id;
const market_key = `${current_market}_${current_locale}`;
console.log(market_key, algoliaShopify.config.markets_mapping);
const market_suffix = algoliaShopify.config.markets_mapping.find(value => value.key === market_key)?.suffix || '';
const hypen = market_suffix === '' ? '' : '_';
const AL_PRODUCTS_IDX_NAME = 'shopify_theoblistproducts' + hypen + market_suffix;
const AL_PRODUCTS_QUERY_SUGGESTIONS_IDX =  aisIndexName + 'products' + (current_locale == 'en' ? '' : '_france_fr') + '_query_suggestions';
localStorage.setItem('algolia_Index', AL_PRODUCTS_IDX_NAME);
var collectionPageEnabled = is_collection_results_page;
if(collectionPageEnabled) {
	AIS_COLLECTION_IDX_NAME = 'shopify_theoblistcollections' + hypen + market_suffix; 
}

if(current_locale != 'en')
{
	AIS_SEARCH_PAGE = `https://www.oblist.com/${current_locale}/search?q=`
	AL_SITE_BASE_URL = `https://www.oblist.com/${current_locale}`;
}


const AL_CRED = {
    appId: algoliaShopify.config.app_id,
  	searchKey: algoliaShopify.config.search_api_key
	 
};
var searchClient = algoliasearch(
	AL_CRED.appId,
	AL_CRED.searchKey
);


let algoliarecommend = window['@algolia/recommend'];
if(!algoliarecommend)
  algoliarecommend = window['recommendClient'];
const recommendClient = algoliarecommend.recommendClient(
   AL_CRED.appId,
   AL_CRED.searchKey
);

let recommendIndex;
if(current_locale != 'en')
  recommendIndex = 'shopify_theoblistproducts_france_fr';
else 
  recommendIndex = 'shopify_theoblistproducts';

const AL_RECS_PRODUCTS_IDX_NAME = algoliaShopify.config.index_prefix + 'products';
var aisInputSelector = '#header_autocomplete,#header_mbl_autocomplete';
const containers = Array.from(document.querySelectorAll(aisInputSelector));
  containers.forEach(container => {
    if(!container) return;
    container.innerHTML = ''
    const containerClasses = container.classList;
    containerClasses.add('aa-MainContainer');
  });

var hbAlgOpts = {};
hbAlgOpts.nsTxt = 'No Results Found';
hbAlgOpts.psTxt = 'Popular Right Now';
hbAlgOpts.cSTxt = 'Explore By Collection';
hbAlgOpts.recsTxt ='Recommended for you';

function getItemUrl({ query }) {
  return getInstantSearchUrl({ query });
}
function getInstantSearchUrl(query) {
  return `${AIS_SEARCH_PAGE}${query}`;
}
function createItemWrapperTemplate({query,children, html }) {
  const uiState = { query };
  
  return html`<div class="aa-ItemWrapper">
   <div class="aa-ItemContent">
      <div class="aa-ItemIcon aa-ItemIcon--noBorder">
         <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.516 6.984v5.25l4.5 2.672-0.75 1.266-5.25-3.188v-6h1.5zM12 20.016q3.281 0 5.648-2.367t2.367-5.648-2.367-5.648-5.648-2.367-5.648 2.367-2.367 5.648 2.367 5.648 5.648 2.367zM12 2.016q4.125 0 7.055 2.93t2.93 7.055-2.93 7.055-7.055 2.93-7.055-2.93-2.93-7.055 2.93-7.055 7.055-2.93z"></path>
         </svg>
      </div>
      <div class="aa-ItemContentBody">
         <div class="aa-ItemContentTitle">${query}</div>
      </div>
   </div>
   <div class="aa-ItemActions">
     <button class="aa-ItemActionButton" title="Remove this search">
        <svg viewBox="0 0 24 24" fill="currentColor">
           <path d="M18 7v13c0 0.276-0.111 0.525-0.293 0.707s-0.431 0.293-0.707 0.293h-10c-0.276 0-0.525-0.111-0.707-0.293s-0.293-0.431-0.293-0.707v-13zM17 5v-1c0-0.828-0.337-1.58-0.879-2.121s-1.293-0.879-2.121-0.879h-4c-0.828 0-1.58 0.337-2.121 0.879s-0.879 1.293-0.879 2.121v1h-4c-0.552 0-1 0.448-1 1s0.448 1 1 1h1v13c0 0.828 0.337 1.58 0.879 2.121s1.293 0.879 2.121 0.879h10c0.828 0 1.58-0.337 2.121-0.879s0.879-1.293 0.879-2.121v-13h1c0.552 0 1-0.448 1-1s-0.448-1-1-1zM9 5v-1c0-0.276 0.111-0.525 0.293-0.707s0.431-0.293 0.707-0.293h4c0.276 0 0.525 0.111 0.707 0.293s0.293 0.431 0.293 0.707v1zM9 11v6c0 0.552 0.448 1 1 1s1-0.448 1-1v-6c0-0.552-0.448-1-1-1s-1 0.448-1 1zM13 11v6c0 0.552 0.448 1 1 1s1-0.448 1-1v-6c0-0.552-0.448-1-1-1s-1 0.448-1 1z"></path>
        </svg>
     </button>
   </div>
   </div>`;
}

const recentSearchesPlugin = createLocalStorageRecentSearchesPlugin({
    key: 'RECENT_SEARCH',
    limit: 5,
    transformSource({ source }) {
      return {
        ...source,
        
        getItemUrl({ item }) {
          return `${AIS_SEARCH_PAGE}${item.label}`;
        },
         
      templates: {
        ...source.templates,
        item(params) {
          const { item, html } = params;

          return html`<a
            class="aa-ItemLink"
            href="${AIS_SEARCH_PAGE}${item.label}"
          >
            ${source.templates.item(params).props.children}
          </a>`;
        },
      },
      };
    },
});

let hbSearchOptions = {};
hbSearchOptions.type ='small';
const detachedMediaQuery = hbSearchOptions.type === "overlay" ? "all" : "(max-width: 320px)";

var aisRecsItemsArr = [];
const aisMaxRecs = 3;
const aisThreshold = 40;
const aisShowRecsItems = true;
let recsQueryId = '';
function fetchRecommededProducts() {
  return new Promise((resolve, reject) => {
    var indexName = AL_RECS_PRODUCTS_IDX_NAME;
		var threshold = aisThreshold;
		var maxRecommendations = aisMaxRecs;
    recommendClient.getRecommendations({
      requests: [
        {
          indexName: recommendIndex,
          // objectID: 'objectID',
          model: 'trending-items',
          threshold: threshold,
          maxRecommendations,
        },
      ],
    }).then(response => {
      console.log('recs:');
      console.log(response);
      const results = response.results[0].hits;
      recsQueryId = response.results[0].queryID || '';            
      aisRecsItemsArr = results.map(		
        mapHitToRecsProduct
      );
      resolve(aisRecsItemsArr);
    }).catch(err => {
      console.error('Please configure the "Trending items" recommend model on Algolia Dashboard:', err);
      resolve([]);
    });
  });
}

function mapHitToRecsProduct(hit) {
    let proUrl = Shopify.routes.root + 'products/' + hit.handle + '?queryID='+recsQueryId;
    return {
        label: hit.title,
		name: hit.title,
        objectID: hit.objectID,
        img: hit.product_image || 'https://oblist.com/cdn/shop/files/THE_OBLIST_LOGO_WEBSITE_OFFICIAL.png?width=300',
        url: proUrl || hit.handle,
    };
}
function mapHitToAutocompleteProduct(hit) {
	let proUrl = Shopify.routes.root + 'products/' + hit.handle + '?queryID='+recsQueryId;
    return {
		...hit,
        url: proUrl || hit.handle,
    };
}

function getRecsItemsArray() {
    if (!aisShowRecsItems) {
        return Promise.resolve([]);
    }

    if (aisRecsItemsArr.length === 0) {
        return fetchRecommededProducts();
    }

    return Promise.resolve(aisRecsItemsArr);
}

const recsItemsPlugin = {
	getSources() {
		return [
		  {
			sourceId: 'recsItemsPlugin',
			getItems() {
				return getRecsItemsArray();
			},
			templates: {
				header({html, items, state}) {
                  if(!items) {
                    return '';
                  }
					return html`
						<div class="aa-SourceHeader">
							<span class="aa-SourceHeaderTitle">
								${hbAlgOpts.recsTxt}
							</span>
							<div class="aa-SourceHeaderLine">
							</div>
						</div>`;
				},				 
				item({item, components, html}) {
                   item = algoliasearch.helpers.localizeHitData(item);
				   var a = item;
					return html `
						<a class="aa-ItemLink" href=${a.url}>
							<div class="aa-ItemContent">
								<div class="aa-ImgIcon aa-ItemIcon--picture aa-ItemIcon--alignTop">
								<img width="60" height="60" class="swatch-circle hidden-xs-down" src=${a.img}/>
							</div>
							<div class="aa-ItemContentBody">
								<div class="aa-ItemContentTitle">
								${components.Highlight(
									{
										hit: a,
										attribute: "name",
										tagName: "mark"
									})}
								</div>
								</div>
							</div>
						</a>`;
				},
			},		
		},
	];
  },
};

 
const querySuggestionsPlugin = createQuerySuggestionsPlugin({
	searchClient,
	future: { preserveSharedStateOnUnmount: true },
	insights: true,
    getSearchParams() {
      return {
        hitsPerPage: 4,
        clickAnalytics: true,
        distinct: true,
      };
    },
	indexName: AL_PRODUCTS_QUERY_SUGGESTIONS_IDX,		
	transformSource({ source, state, onTapAhead  }) {
		return {
		  ...source,
		  templates: {
			noResults({html}) {
				//return html`<p>${hbAlgOpts.nsTxt}</p>`;
              return '';
			},
			header({html, items, state}) {
              if(state.query){
                return '';
              }
			  return html`<div class="aa-SourceHeader"><span class="aa-SourceHeaderTitle">${hbAlgOpts.psTxt}</span><div class="aa-SourceHeaderLine"></div></div>`;
			},
			item(params) {
			  const { item, html,components, state } = params;
              if(state.query) {
                return html`<a class="aa-ItemLink" href="${AL_SITE_BASE_URL}/search?q=${item.query}">
    				<div class="aa-ItemContent">                   
                     <div class="aa-ItemContentBody"><div class="aa-ItemContentTitle">${components.Highlight({hit: item, attribute: "query",tagName: "mark"})} </div></div></div>
  			     </a>`;
              }
			  return html`<a class="aa-ItemLink" href="${AL_SITE_BASE_URL}/search?q=${item.query}">
				<div class="aa-ItemContent"><div class="aa-ItemIcon aa-ItemIcon--noBorder">
                 <svg width="15px" height="10px" viewBox="0 0 15 10" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
          <title>Path</title>
          <g id="SEARCH-MOBILE-&amp;-DESKTOP" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
              <g id="iPhone-11-Pro-Copy-2" transform="translate(-30, -179)" fill="#01690F" fill-rule="nonzero">
                  <g id="Group-2" transform="translate(30, 174)">
                      <g id="arrow-trending" transform="translate(0, 5)">
                          <path d="M8.11899698,0 L14.4281036,0.00223565001 L14.5359805,0.0209535501 L14.6138449,0.0472403001 L14.687205,0.0834186878 L14.7645458,0.1361524 L14.8363653,0.203335676 L14.8872182,0.266675251 L14.930628,0.338511839 L14.9709182,0.436001039 L14.9853039,0.489892777 L14.9994157,0.597896039 L15,6.87500002 C15,7.22017799 14.7202136,7.5 14.3750795,7.5 C14.0682937,7.5 13.8131405,7.27890607 13.7602274,6.98734456 L13.750159,6.87500002 L13.7495006,2.13375001 L7.32134287,8.56684378 C7.10458701,8.7837234 6.76809065,8.80801915 6.52450873,8.63959628 L6.43793622,8.56740378 L4.37490531,6.50842155 L1.066806,9.81694178 C0.822759365,10.0610194 0.427081608,10.0610194 0.183034972,9.81694178 C-0.0338953651,9.59998378 -0.0579987359,9.26320328 0.110724859,9.01961815 L0.183034972,8.93305828 L3.93255791,5.18305828 C4.14932784,4.96626077 4.4857661,4.94200879 4.72930802,5.11041354 L4.81586656,5.18259633 L6.87879944,7.24148067 L12.8646132,1.25 L8.11899698,1.25 C7.81221115,1.25 7.55705801,1.02890605 7.5041448,0.73734454 L7.49407649,0.625000002 C7.49407649,0.279822038 7.77386293,0 8.11899698,0 L8.11899698,0 Z" id="Path"></path>
                      </g>
                  </g>
              </g>
          </g>
      </svg> 
            </div><div class="aa-ItemContentBody"><div class="aa-ItemContentTitle">${components.Highlight({hit: item, attribute: "query",tagName: "mark"})} </div></div></div>
			  </a>`;
			},
		  },
		  getItemUrl({ item }) {
			return `${AL_SITE_BASE_URL}/search?q=${item.query}`;
          },		  
		};
	},			
});

const productsPlugin = {
	getSources({ query }) {
		if (!query) {
		  return [];
		}
		return [
		  {
			sourceId: 'productsPluginsNotBeingUsed',
			getItems() {
			  return getAlgoliaResults({
				searchClient,
				queries: [
				  {
					indexName: AL_PRODUCTS_IDX_NAME,
					query,
					params: {
					  hitsPerPage: 0,
					  clickAnalytics: true, 
                      distinct: true,
					},
				  },
				],
				
			  });
			},
			/*onSelect({ setIsOpen }) {
				setIsOpen(false);
			},*/
			getItemInputValue({ item }) {
			  //return item.collections[item.collections.length - 1];
              return item.product_type;
			},
			templates: {				
                item({item, components, html}) {
                   item = algoliasearch.helpers.localizeHitData(item);
					var a = item; 
					return html `
						<a class="plug aa-ItemLink" href=${a.url}>
							<div class="aa-ItemContent">
								<div class="aa-ImgIcon aa-ItemIcon--picture aa-ItemIcon--alignTop">
								<img width="100" height="135" class="swatch-circle hidden-xs-down" src=${a.img}/>
							</div>
							<div class="aa-ItemContentBody">
								<div class="aa-ItemContentTitle">
								${components.Highlight(
									{
										hit: a,
										attribute: "name",
										tagName: "mark"
									})}
								</div>
								</div>
							</div>
						</a>`;
				}              
			},
		  },
		];
	},
};

const categoriesPlugin = {
	getSources({ query }) {
		if (!query) {
		  return [];
		}
		return [
		  {
			sourceId: 'categoriesPlugin',
			getItems() {
			  return getAlgoliaResults({
				searchClient,
				queries: [
				  {
					indexName: AIS_COLLECTION_IDX_NAME, //'shopify_theoblistcollections',
					query,
					params: {
					  hitsPerPage: 2,
					  distinct: true,
					  clickAnalytics: true,
					},
				  },
				],
			  });
			},
			getItemInputValue({ item }) {
			  //return item.collections[item.collections.length - 1];
              return item.title;
			},
			templates: {
				header({html, items}) {
					return html`<div class="aa-SourceHeader"><span class="aa-SourceHeaderTitle">${hbAlgOpts.cSTxt}</span>
					<div class="aa-SourceHeaderLine"></div></div>`;
				},
				item({ html, item, components }) {
					return CategoryItem({ html, item, components });
				},
			},
		  },
		];
	},
};
 
 const autocompleteOptions = {  
	placeholder: hbAlgOpts.phTxt || 'Search by brand, article...',
	openOnFocus: true,
	detachedMediaQuery: detachedMediaQuery,
	debug: false,
	getSources({ query, state }) {
		return [
		  {
			sourceId: 'productsPlugin',
			getItems() {
			  return getAlgoliaResults({
				searchClient,
				queries: [
				  {
					indexName: AL_PRODUCTS_IDX_NAME,
					query,
					params: {
					  attributesToSnippet: ['*:10'],
                      snippetEllipsisText: '…',					   
					  hitsPerPage: 4,
                      distinct: true,
					},
				  },
				],
				transformResponse({ hits }) {
					const transformed =  hits[0].map(hit => mapHitToAutocompleteProduct(hit));
					return transformed;
				},
			  });
			},
			templates: {
                noResults({state, html, Fragment, components, source }){
					//return html`<div>No Results found</div>`;
                    return '';
				},
				header({html, items}) {
    				return html`<div class="aa-SourceHeader"><span class="aa-SourceHeaderTitle">${hbAlgOpts.recsTxt}</span><div class="aa-SourceHeaderLine"></div></div>`;
			    },
                item({item, components, html}) {
                   item = algoliasearch.helpers.localizeHitData(item);                   
					var a = item;
					return html `
						<a class="autoPlug aa-ItemLink" href=${a.url}>
							<div class="aa-ItemContent">
								<div class="aa-ImgIcon aa-ItemIcon--picture aa-ItemIcon--alignTop">
								<img width="60" height="60" class="swatch-circle hidden-xs-down" src=${a.image}/>
							</div>
							<div class="aa-ItemContentBody">
								<div class="aa-ItemContentTitle">
								${components.Highlight(
									{
										hit: a,
										attribute: "title",
										tagName: "mark"
									})}
								</div>
								</div>
							</div>
						</a>`;
				},
			},
		  },
		];
	},
	plugins: [
		recsItemsPlugin,		 
		productsPlugin,
    recentSearchesPlugin,
		querySuggestionsPlugin,
		categoriesPlugin 
	],
	renderNoResults({ render, html, state }, root) {
		render(
		  html`<div class="aa-PanelLayout aa-Panel--scrollable">
			  No results for "${state.query}".
			</div>`,
		  root
		)
    },
	render({ elements, children, state, render, html, 
		components, createElement, Fragment
	}, root) {
		const { preview } = state.context;
		const {
			recsItemsPlugin: recsItems,			 
			productsPlugin: products,			
			recentSearchesPlugin: recentSearches,
			querySuggestionsPlugin: querySuggestions,
			categoriesPlugin: categories
		} = elements;
		
		const sourceIdsToExclude = [
			'popularPlugin', 
			'popularCategoriesPlugin'
		];
		
		const hasResults =
		  state.collections
			.filter(
			  ({ source }) => sourceIdsToExclude.indexOf(source.sourceId) === -1
			)
			.reduce((prev, curr) => prev + curr.items.length, 0) > 0;
		
		render(
		  html`<div>
	   <div class="aa-PanelLayout aa-Panel--scrollable">
       <div class="aa-PanelSections">
          <div class="aa-PanelSection--left">
    	    ${!state.query && recentSearches ? html`<div class="aa-PanelSection--recent"><Fragment>${recentSearches}</Fragment></div>`: ''}
    		${querySuggestions ? html`<div class="aa-PanelSection--suggestions">${querySuggestions} </div>` : ''  }
            ${categories ? html`<div class="aa-PanelSection--categories">${categories} </div>` : ''  }        
            ${!state.query && recsItems ? html`<div class="aa-PanelSection--recommendedItems">${recsItems}</div>` : ''  }
            ${state.query && products ? html`<div class="aa-PanelSection--recommendedItems prod">${products}</div>` : ''  }
          </div>
       </div>
    </div>
</div>`,
		  root
		);
	},
	onSubmit({ state }) {
		//setInstantSearchUiState({ query: state.query });
        window.location.href = `${window.Shopify.routes.root}search?q=${encodeURIComponent(state.query)}`;
	},
	// onReset() {
	// 	  setInstantSearchUiState({ query: '' })
	// },
	onStateChange({ prevState, state }) {
		if (prevState.query !== state.query) {
          if (state.query.length < searchMinChars
            && state.query.length > 0) {
            return;
          }
        }

        // When the last recent search is removed and
        // the autocomplete menu is empty, we close it.
        if (state.collections.length === 0 && prevState.collections.length > 0) {
          //autocompleteSearch.setIsOpen(false);
          //autocompleteSearch.refresh();
        }
    },
 }

const aaInputs = containers.map(container => {
    return autocomplete({
      container,
      ...autocompleteOptions
    });
});

function onSelect({ setIsOpen, setQuery, event, query }) {
  if (isModifierEvent(event)) {
    return;
  }

  setQuery(query);
  setIsOpen(false);
}


function debounceAlg(fn, time) {
    let timerId = undefined;    
    return function(...args) {
        if (timerId) {
          clearTimeout(timerId);
        }    
        timerId = setTimeout(() => fn(...args), time);
    }
}

function ReverseHighlight(hit, attribute) {
  if (!hit || !attribute || attribute.length !== 2) {
    return null;
  }

  const attributeName = attribute[0];
  const index = parseInt(attribute[1]);
  var category = hit[attributeName][index];
  var showFullPath = true;
  if(!showFullPath){
      return category;
  }
  category = hit[attributeName].toString().replace(/,/g, ' > ');
  return category;
}

function CategoryItem({ html, item, components }) {
   if(typeof item.title === "undefined") {
		return;
	}
	//console.log(item.collections);
	/*const categoryIndex = ReverseHighlight(
		item,
		[
			"collections", 
			`${item.collections.length - 1}`
		]
	);*/
  const collectionUrl = AIS_COLLECTION_PAGE + item.handle;
  return html`<a href="${collectionUrl}" title="aa-ItemCategoryLink">
  <div className="aa-ItemWrapper aa-CategoryItem">
      <div className="aa-ItemContent">         
        <div className="aa-ItemContentBody">
          <div className="aa-ItemContentTitle">
          
              ${components.Highlight({ hit: item, attribute: "title",tagName: "mark"})}</div>
        </div>
      </div>
	</div>
  </a>`;
}

function formatPrice(value, currency = false) {
    return algoliasearch.formatMoney(Number(value) * 100, currency);
}
function displayPrice(item, distinct) {
      if (distinct) {
        var min = item.variants_min_price;
        var max = item.variants_max_price;
        var currency = item.currency || false;
        if (min && max && min !== max) {
          return  algoliasearch.translations.from + ' ' + formatPrice(min, currency);
        }
      }
      return formatPrice(item.price, item.currency);
}

function isModifierEvent(event) {
  const isMiddleClick = event.button === 1;

  return (
    isMiddleClick ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  );
}

function cx(...classNames) {
  return classNames.filter(Boolean).join(' ');
}

function formatPrice(value, currency) {
  return value.toLocaleString('en-US', { style: 'currency', currency });
}

var btnSub = document.querySelector('#header_autocomplete button.aa-SubmitButton');
if(btnSub) {
	if (btnSub.getAttribute('type') === 'submit') {         
        btnSub.setAttribute('type', 'button');   
    } 
}

var btnSub = document.querySelector('#header_mbl_autocomplete button.aa-SubmitButton');
if(btnSub) {
	if (btnSub.getAttribute('type') === 'submit') {         
        btnSub.setAttribute('type', 'button');   
    } 
}

document.addEventListener('click', function(event) {
	// var inputElements = document.getElementsByClassName('aa-Input');
	// if (inputElements) {
	//   for (var i = 0; i < inputElements.length; i++) {
	// 	var inputElement = inputElements[i];
	// 	inputElement?.addEventListener('blur', function(event) {
		  var clickedElement = event.target; // Use relatedTarget for blur event
  
		  // Function to check if an element has the specified class or if any of its parents have it
		  function hasSpecificClass(element, className) {
			while (element) {
			  if (element.classList && element.classList.contains(className)) {
				return true;
			  }
			  element = element.parentElement;
			}
			return false;
		  }
  
		  
		  // Check if the clicked element or any of its parents have the specified class
		  if (!hasSpecificClass(clickedElement, 'aa-Panel') && !hasSpecificClass(clickedElement, 'aa-Input')) {
			aaInputs.forEach(aaInput => {
			  aaInput.setIsOpen(false);
			});
		  }
		// });
	//   }
	// }
  });
  