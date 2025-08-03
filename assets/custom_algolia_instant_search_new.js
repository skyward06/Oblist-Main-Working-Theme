(async function (algolia) {
  "use strict";

  /**
   * Extracts the user ID from the Google Analytics device ID.
   * @example `GA1.1.xxxxxxxxxx.xxxxxxxxxx => xxxxxxxxxx_xxxxxxxxxx`
   * @link https://support.google.com/analytics/answer/11397207
   */
  function extractGoogleAnalyticsUserIdFromCookie(gaCookie) {
    if (gaCookie) {
      // Remove the Google Analytics tracker from the device ID.
      const userIdParts = gaCookie.split(".").slice(-2);
      if (userIdParts.length === 2) {
        return userIdParts.join("_");
      }
    }
    return undefined;
  }

  function getBrowserCookie(cookieName) {
    // In React Native environments, `document.cookie` doesn't exist.
    if (typeof document !== "object" || typeof document.cookie !== "string") {
      return undefined;
    }
    const name = cookieName + "=";
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(";");
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === " ") {
        c = c.substring(1);
      }
      if (c.indexOf(name) === 0) {
        return c.substring(name.length, c.length);
      }
    }
    return undefined;
  }

  /**
   * Returns the Google Analytics User ID from a browser cookie name.
   * @example `getGoogleAnalyticsUserIdFromBrowserCookie('_ga')`
   */
  function getGoogleAnalyticsUserIdFromBrowserCookie(cookieName) {
    const browserCookie = getBrowserCookie(cookieName);

    if (!browserCookie) {
      return undefined;
    }

    return extractGoogleAnalyticsUserIdFromCookie(browserCookie);
  }
  
  if (!window.location.pathname.includes("/collections/")) {
    // console.log("not a collection page");
    //return;
  } else if (window.location.pathname.includes("/collections/roo")) {
    // console.log("rooms page");
    //return;
  }

  const is_collection_results_page = Boolean(
    // We want to match `/collections/handle` but only if handle != 'all'
    window.location.pathname.match(
      /(^\/\w{2}\/|^\/|^\/\w{2}-\w{2}\/)collections\/(?!all$)([^/]+)[/]*$/
    )
    /**
     * To match /collections/handle/handle-two links as well, please use
     * the following regex instead:
     */
    // window.location.pathname.match(/(^\/\w{2}\/|^\/|^\/\w{2}-\w{2}\/)collections\/(?!all)(.*)$/)
  );
  var instantsearch = algolia.externals.instantsearch;
  var algoliasearch = algolia.externals.algoliasearch;
  var searchBox = algolia.externals.widgets.searchBox;
  var sortBy = algolia.externals.widgets.sortBy;
  var clearRefinements = algolia.externals.widgets.clearRefinements;
  var panel = algolia.externals.widgets.panel;
  var hits = algolia.externals.widgets.hits;
  var infiniteHits = algolia.externals.widgets.infiniteHits;
  var pagination = algolia.externals.widgets.pagination;
  var stats = algolia.externals.widgets.stats;
  var configure = algolia.externals.widgets.configure;
  var dynamicWidgets = algolia.externals.widgets.dynamicWidgets;
  var refinementList = algolia.externals.widgets.refinementList;
  var rangeSlider = algolia.externals.widgets.rangeSlider;
  var toggleRefinement = algolia.externals.widgets.toggleRefinement;
  var index_suffix = "_france_fr";
  var connectCurrentRefinements =
    algolia.externals.connectors.connectCurrentRefinements;

  var collectionPageEnabled = is_collection_results_page;
  let collection_name = '';
  let collection_handle = '';
  
  
  const current_locale = algoliaShopify.shopify.market.language.shop_locale.locale;
  const current_market = algoliaShopify.shopify.market.id;
  const market_key = `${current_market}_${current_locale}`;
  const market_suffix = algoliaShopify.config.markets_mapping.find(value => value.key === market_key)?.suffix || '';
  const market_region = algoliaShopify.config.markets_mapping.find(value => value.key === market_key)?.regions[0] || 'FR';
  const hypen = market_suffix === '' ? '' : '_';
  var algoliaIndexName = algoliaShopify.config.index_prefix + 'products' + hypen + market_suffix;
  var algoliaCollectionName = algoliaShopify.config.index_prefix + 'collections' + hypen + market_suffix;
  const client = algoliasearch(
    algoliaShopify.config.app_id,
    algoliaShopify.config.search_api_key)
  const index = client.initIndex(algoliaCollectionName);
  const currency = algolia.helpers.getMarketCurrency(market_region);

  
  if(collectionPageEnabled) {
      collection_name = window.location.pathname.match(
      /(^\/\w{2}\/|^\/|^\/\w{2}-\w{2}\/)collections\/(?!all$)([^/]+)[/]*$/
    )[2];

      collection_handle = document.querySelector(".collection_handle").innerHTML;
      const collection_vendor = document.querySelector(".collection_vendor").innerHTML;
      if(collection_vendor == 'true' || collection_vendor == 'True') {
        algoliaIndexName = `${algoliaIndexName}_price_asc`;
      }
      // console.log("collection_handle", collection_handle);
    
    if (collection_handle == "Mobiliers") {
        collection_handle = "furniture";
      } else if (collection_handle == "Couverts") {
        collection_handle = "cutlery";
      } else if (collection_handle == "Bols") {
        collection_handle = "bowls";
      } else if (collection_handle == "Photographie") {
        // broken
        collection_handle = "photography";
      } else if (collection_handle == "Dessins") {
        collection_handle = "drawings";
      } else if (collection_handle == "Art") {
        // broken
        collection_handle = "collectibles";  
      } else if (collection_handle == "Miroirs") {
        collection_handle = "mirrors";
      } else if (collection_handle == "Plaid de lit") {
        // broken
        collection_handle = "plaids";
      } else if (collection_handle == "Luminaires") {
        collection_handle = "lighting";
      } else if (collection_handle == "Tapis") {
        collection_handle = "rugs";
      } else if (collection_handle == "Literie") {
        collection_handle = "bedding";
      } else if (collection_handle == "Coussins") {
        collection_handle = "pillows";
      } else if (collection_handle == "Des boites") {
        collection_handle = "boxes";
      } else if (collection_handle == "Paniers") {
        collection_handle = "baskets";
      } else if (collection_handle == "Service de Table") {
        collection_handle = "serveware";
        } else if (collection_handle == "lampe-a-poser-salon") {
        collection_handle = "table-lamps-for-living-rooms";
      } else if (collection_handle == "cendrier-en-verre") {
        collection_handle = "glass-ashtray";
         } else if (collection_handle == "applique-murale-design") {
        collection_handle = "wall-lights";
      } else if (collection_handle == "Jeux") {
        collection_handle = "games";
      }
    
      if (collection_name == "new-arrivals" || collection_name == "nouveautes") {
          algoliaIndexName = algoliaShopify.config.index_prefix + "products" + hypen + market_suffix + "_published_at_desc";
      }    
  }
  
var results_selector = collectionPageEnabled
    ? algoliaShopify.config.collection_css_selector
    : algoliaShopify.config.results_selector;

var activeSortOrders =
    collectionPageEnabled && algolia.collectionSortOrders
      ? algolia.collectionSortOrders
      : algolia.sortOrders;

activeSortOrders = activeSortOrders.map(order => {
  let value = order.value
  value = value.replace('products', 'products' + hypen + market_suffix);
  return {...order, value: value};
})

  
var aisInstantRouting = false;

if (window.location.pathname.includes("/fr/collections/")) {
  algoliaIndexName = algoliaShopify.config.index_prefix + 'products' + hypen + market_suffix;
}

  if(collectionPageEnabled) {
         aisInstantRouting = {    
          router: instantsearch.routers.history({
            windowTitle({ category, query }) {
              if(!collectionPageEnabled) {
                const queryTitle = query ? `Results for "${query}"` : 'Search';  
                if (category) {
                  return `${category} – ${queryTitle}`;
                }
                return queryTitle;
              }            
            },
            createURL({ qsModule, routeState, location }) {
              const urlParts = location.href.match(/^(.*?)\/search/);
              const { origin, pathname, hash, search } = location;
              const indexState = routeState[algoliaIndexName] || {};
              if (!indexState.query) {
                return `${origin}${pathname}${hash}`;
              }
              
              let baseUrl = `${urlParts ? urlParts[1] : ""}/`;               
              if (window.location.pathname.includes("/fr/collections/")) {
                baseUrl = baseUrl + "fr/";
              }
     
              const queryParameters = {};
              if (routeState.query) {
                queryParameters.query = encodeURIComponent(routeState.query) || customQuery;
              } else {
                queryParameters.query = customQuery;
              }
              if (routeState.page !== 1) {
                queryParameters.page = routeState.page;
              }
              if (routeState.product_type) {
                queryParameters.product_type =
                  routeState.product_type.map(encodeURIComponent);
              }
  
              const queryString = qsModule.stringify(queryParameters, {
                addQueryPrefix: true,
                arrayFormat: "repeat",
              });
              let middle_path= 'search/';
              if(is_collection_results_page) {
                middle_path = 'collections/'+collection_name;
              }
              return `${baseUrl}${middle_path}${queryString}`;
            },
  
            parseURL({ qsModule, location }) {
              const {
                query = "",
                page,
                product_type = [],
              } = qsModule.parse(location.search.slice(1));
              // `qs` does not return an array when there's a single value.
              const allProductTypes = Array.isArray(product_type)
                ? product_type
                : [product_type].filter(Boolean);
  
              return {
                query: decodeURIComponent(query),
                page,
                product_type: allProductTypes.map(decodeURIComponent),
              };
            },
          }),
          stateMapping: {
            stateToRoute(uiState) {
              const indexUiState = uiState[algoliaIndexName];
              return {
                query: indexUiState.query,
                q: indexUiState.query,
                product_type:
                  indexUiState.refinementList &&
                  indexUiState.refinementList.product_type,
                page: indexUiState.page,
              };
            },
            routeToState(routeState) {
              return {
                [algoliaIndexName]: {
                  ...initialUiState.algoliaIndexName,
                  query: routeState.query
                      ? routeState.query
                      : initialUiState[algoliaIndexName].query,
                  refinementList: {
                    product_type: routeState.product_type,
                  },
                  page: routeState.page,
                },
              };
            },
          },
    };  
  } 
  

  
  let chevronHTML = `
            <span class="circle-chevron group-hover:colors group-expanded:colors group-expanded:rotate">
              <svg
                role="presentation"
                focusable="false"
                width="20"
                height="18"
                class="icon icon-chevron-bottom-small"
                viewBox="0 0 8 6"
              >
                <path
                  d="m1 1.5 3 3 3-3"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="0.5"
                ></path>
              </svg>
            </span>`;
      
if(algoliaShopify.config.index_prefix === algoliaIndexName) {
    algoliaIndexName += 'products'; 
}

  
   var url_string = window.location.protocol + "//" + window.location.host + "/" + window.location.pathname + window.location.search; //window.location.href
   var url = new URL(url_string);
   var collection_meta_enabled = false;
   var collection_meta_keyword = '';
   var customQuery = url.searchParams.get("q") || '';
   let statedPage = url.searchParams.get("page");
   statedPage = statedPage ? statedPage - 1: 0;


  // index.setSettings({
  //   distinct: true,
  //   attributeForDistinct: 'id' // Replace 'productID' with your attribute
  // }).then(() => {
  //   console.log('Index settings updated');
  // });


  var instant = {
    distinct: true,
    facets: {
      hidden:
        collectionPageEnabled && algolia.collectionHiddenFacets
          ? algolia.collectionHiddenFacets
          : algolia.hiddenFacets,
      shown:
        collectionPageEnabled && algolia.collectionShownFacets
          ? algolia.collectionShownFacets
          : algolia.shownFacets,
      list:
        collectionPageEnabled && algolia.collectionFacets
          ? algolia.collectionFacets
          : algolia.facets,
      widgets:
        collectionPageEnabled && algolia.collectionFacetsWidgets
          ? algolia.collectionFacetsWidgets
          : algolia.facetsWidgets,
    },
    search: instantsearch({
      indexName: algoliaIndexName,
      numberLocale: current_locale,
      initialUiState: {
        algoliaIndexName: {
            query: customQuery,
            page: 2,
            hitsPerPage: 4
        }
      },
      insights: true,
      searchClient: algoliasearch(
        algoliaShopify.config.app_id,
        algoliaShopify.config.search_api_key,
        {
          _useRequestCache: true,
        }
      ),       
      routing: {
        stateMapping: {
          // Maps the `query` to the URL parameter `q`
          stateToRoute(uiState) {
            return !customQuery ? {
              q: uiState[algoliaIndexName].query,
              page: uiState[algoliaIndexName].page,
              hitsPerPage: uiState[algoliaIndexName].hitsPerPage,
            } : {
              q: customQuery,
              page: uiState[algoliaIndexName].page,
              hitsPerPage: uiState[algoliaIndexName].hitsPerPage,
            };
          },
          routeToState(routeState) {
            const newPage = routeState.page ? parseInt(routeState.page) - 1 : 0;
            if ( statedPage != newPage ) {
              statedPage = newPage;
              location.reload();
            }
            
            return {
              [algoliaIndexName]: {
                query: routeState.q || '',
                page: routeState.page || 1,
                hitsPerPage: routeState.hitsPerPage || 10,
              },
            };
          },
        },
      },
    }),
    stalledSearchDelay: 500,
    selector: results_selector + ", .algolia-shopify-instantsearch , #ais-page", //+ ", .algolia-shopify-instantsearch",
    sortOrders: activeSortOrders,
  };

  let initialUiState = {};
  initialUiState[algoliaIndexName] = {
    query: customQuery,
  };
  
  instant.search.client.addAlgoliaAgent("Custom Algolia Integration");

  // Set userToken with the same ID as the Google Analytics User ID
  const userToken = getGoogleAnalyticsUserIdFromBrowserCookie("_ga");
  window.aa("setUserToken", userToken);

  localStorage.setItem('ais_user_id', userToken);

  //Link CSS and set up CSS variables
  const cssFile = document.getElementById(
    "template_algolia_instant_search.css"
  );

  window.algoliasearch.appendStyle(cssFile.text);

  // Instantiating the main page
  instant.$results = document.querySelector(".shopify-section--main-collection").querySelector(".container");
  // instant.$results.innerHTML = "";
  
  document.addEventListener("DOMContentLoaded", async function () {
    const sidebarMenu = document.querySelector(".sidebar-menu-container");
    let check = false;
    // (function(a){if(/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substr(0,4))) check = true;})(navigator.userAgent||navigator.vendor||window.opera);
    // const isMobile = check; // navigator.userAgentData.mobile;
    
    const toMatch = [
      /Android/i,
      /webOS/i,
      /iPhone/i,
      /iPad/i,
      /iPod/i,
      /BlackBerry/i,
      /Windows Phone/i
    ];
    
    const isMobile = toMatch.some((toMatchItem) => {
        return navigator.userAgent.match(toMatchItem);
    });
    let showFacets = !isMobile && !collectionPageEnabled ? true : false;
    let sortByDiv = document.querySelector('.ais-sort-orders-container');
    if(sortByDiv) {  
      sortByDiv.classList.add('justify-end'); 
      //sortByDiv  : sortByDiv.classList.remove('justify-end'); 
    }
    instant.$results.insertAdjacentHTML(
      "beforeend",
      `<div class="ais-page">
          <div class="ais-overlay ${showFacets ? 'ais-overlay__shown' : ''}" id="ais-overlay"></div>
          <div class="ais-custom-container ${showFacets ? 'ais-grid-columns' : ''}" id="ais-custom-container">
            <div class="ais-facets-container ${showFacets ? 'ais-facets__shown' : ''}">
              <button class="ais-mobile-close-button" aria-label="Close" style="opacity: 1;">
                <svg role="presentation" stroke-width="1" focusable="false" width="24" height="24" class="icon icon-close" viewBox="0 0 24 24">
                <path d="M17.658 6.343 6.344 17.657M17.658 17.657 6.344 6.343" stroke="currentColor"></path>
                </svg>
              </button>
              <div class="ais-facets" id="ais-facets">
                ${sidebarMenu.outerHTML}
              </div>
            </div>
            <div class="ais-hits" id="ais-hits"></div>
          </div>
        </div>`
    );

    instant.search.addWidgets([
      {
        init: function () {
           //console.log(
           //  'Algolia init - "init" function - instant.search.addWidgets'
           //);
          // Desktop facets display
          var $filterButton = document.querySelector(
            ".filter_hide_show_container"
          );

          if ($filterButton) {
            $filterButton?.addEventListener("click", function () {
              var $facets = document.querySelector(".ais-facets-container");
              // To-do: fix facet display on desktop, some of these methods are not working
              var $overlay = document.querySelector(".ais-overlay");
              
              // Find ais-facets-button element and change text
              if ($facets.classList.contains("ais-facets__shown")) {
                $facets.classList.remove("ais-facets__shown");
                $overlay.classList.remove("ais-overlay__shown");
              } else {
                $facets.classList.add("ais-facets__shown");
                $overlay.classList.add("ais-overlay__shown");
              }
              
              /* Algolia Custom Facet/Product */
              document
              .querySelector(".ais-custom-container")
              .classList.toggle("ais-grid-columns");
              
              //let sortContainer = document.querySelector(".ais-sort-orders-container");
              //if(sortContainer) {                
                  //sortContainer.classList.toggle('justify-end');
              //}
              
            });

            
            
          }
          // Mobile facets display - responsive view
          var $mobileFilterButton = document.querySelector(
            ".collectio_filters_jtpl"
          );
          if ($mobileFilterButton) {
            $mobileFilterButton?.addEventListener("click", function () {
              var $facets = document.querySelector(".ais-facets-container");
              // To-do: fix facet display on desktop, some of these methods are not working
              var $overlay = document.querySelector(".ais-overlay");

              // Find ais-facets-button element and change text
              if ($facets.classList.contains("ais-facets__shown")) {
                $facets.classList.remove("ais-facets__shown");
                $overlay.classList.remove("ais-overlay__shown");
              } else {
                $facets.classList.add("ais-facets__shown");
                $overlay.classList.add("ais-overlay__shown");
              }

              /* Algolia Custom Facet/Product */
              document
                .querySelector(".ais-custom-container")
                .classList.toggle("ais-grid-columns");

                            
            });
          }

          var $mobileCloseButton = document.querySelector(
            ".ais-mobile-close-button"
          );
          $mobileCloseButton?.addEventListener("click", function () {
            var $facets = document.querySelector(".ais-facets-container");
            var $overlay = document.querySelector(".ais-overlay");

            $facets.classList.remove("ais-facets__shown");
            $overlay.classList.remove("ais-overlay__shown");

            /* Algolia Custom Facet/Product */
            document
              .querySelector(".ais-custom-container")
              .classList.toggle("ais-grid-columns");
          });
        },
      },
    ]);

    const pricePanel = panel({
      templates: {
        header() {
          return `<div class="ais-Panel-header-span">Price ${chevronHTML}</div>`;
        },
      },
      tooltips: true,
      cssClasses: {
        body: "ais-Panel-body--expanded",
      },
    })(rangeSlider);

    const inStockOnlyPanel = panel({
      templates: {
        header() {
          return `<div class="ais-Panel-header-span">In stock only 
            ${chevronHTML}</div>`;
        },
      },
    })(toggleRefinement);

    const productTypePanel = panel({
      templates: {
        header(options) {
          // Listen to the render event to add custom functionality for the price slider
          // Adding logic on a different panel to avoid conflicts if the price slider is still rendering
          try {
            // console.log("Algolia facet - render status:", options.status);

            var facetAlgolia = document.querySelector(".ais-RangeSlider");
            if(facetAlgolia){

              // Fetch min and max values
              var min = facetAlgolia?.querySelector(".rheostat-handle-lower")
                .getAttribute("aria-valuemin");
              var max = facetAlgolia?.querySelector(".rheostat-handle-lower")
                .getAttribute("aria-valuemax");
              var valueNowMin = facetAlgolia?.querySelector(".rheostat-handle-lower")
                .getAttribute("aria-valuenow");
              var valueNowMax = facetAlgolia?.querySelector(".rheostat-handle-upper")
                .getAttribute("aria-valuenow");
  
              min = parseInt(min);
              max = parseInt(max);
              valueNowMin = parseInt(valueNowMin);
              valueNowMax = parseInt(valueNowMax);
                
                // Add custom price boxes
                if (
                  document.querySelectorAll(".input-group").length !== 1 &&
                  valueNowMax > 1
                ) {
                  
                var newNode = document.createElement("div");
                var labelNode = document.createElement("div");
                labelNode.innerHTML = `
                  <div class="input-label">Between 
                    <span class="prefix text-subdued">
                      <span class="min-price-label" id='aisMinPriceLabel'>${algolia.helpers.getPriceDisplay(currency, valueNowMin)}</span>
                    </span>
                    -
                    <span class="prefix text-subdued">
                      <span class="max-price-label" id='aisMaxPriceLabel'>${algolia.helpers.getPriceDisplay(currency, valueNowMax)}</span>
                    </span>
                  </div>`;
                
                newNode.innerHTML = `
                  <div class="input-group hide">
                      <label class="input-prefix text-sm">
                          <span class="prefix text-subdued">${currency}</span>
                          <input aria-label="From price" class="field" type="number" inputmode="numeric" name="filter.v.price.gte" id="filter.v.price.gte" min="${min}" max="${max}" step="152" value="${valueNowMin}"placeholder="${min}" autocomplete="off">
                      </label>
                      <span class="text-subdued text-sm">to</span>
                      <label class="input-prefix text-sm">
                          <span class="prefix text-subdued">${currency}</span>
                          <input aria-label="To price" class="field" type="number" inputmode="numeric" name="filter.v.price.lte" id="filter.v.price.lte" min="${min}" max="${max}" step="152" value="${valueNowMax}" placeholder="${max}" autocomplete="off">
                      </label>
                  </div>`;
                facetAlgolia.append(newNode);
                facetAlgolia.prepend(labelNode);
                
                /* Toggle Facet panel display */
  
                var panelHeaders = document.querySelectorAll(".ais-Panel-header");
  
                panelHeaders.forEach(function (panelHeader) {
                  const panelBody = panelHeader.nextElementSibling;
  
                  panelHeader?.addEventListener("click", function () {
                    // console.log("panel header clicked");
                    panelBody.classList.toggle("ais-Panel-body--expanded");
                  });
                });
              }
  
              // Update price boxes when slider is moved
              const observerTarget = document.querySelector(
                ".rheostat-horizontal"
              );
              const config = {
                subtree: true,
                attributeOldValue: true,
              };
  
              // Update price boxes when slider is moved
              const callback = (mutationList) => {
                for (const mutation of mutationList) {
                  if (mutation.attributeName === "aria-valuenow") {
                    if (mutation.target.dataset.handleKey === "0") {
                      let minPriceNow = facetAlgolia.querySelector(
                        "[id='filter.v.price.gte'"
                      ); 
                      if(minPriceNow)
                        minPriceNow.value = mutation.target.getAttribute("aria-valuenow");
                      let aisMin = document.getElementById('aisMinPriceLabel');
                      if(aisMin) {
                        //console.log('minPriceNow: '+ mutation.target.getAttribute("aria-valuenow"));
                        // aisMin.innerHTML = minPriceNow.value + '€';
                        aisMin.innerHTML = algolia.helpers.getPriceDisplay(currency, minPriceNow?.value);
                      }
                    } else if (mutation.target.dataset.handleKey === "1") {
                      let maxPriceBox = facetAlgolia.querySelector(
                        "[id='filter.v.price.lte'"
                      );
  
                      if(maxPriceBox)
                        maxPriceBox.value = mutation.target.getAttribute("aria-valuenow");
  
                       // console.log("max aria-valuenow", valueNowMax);
                       // console.log("max aria-valuemax", max);
                       // console.log("max price box", maxPriceBox?.value);
  
                      if (valueNowMax !== maxPriceBox?.value) {
                        // console.log(" max is out of sync ");
                      }
  
                      let aisMaxPriceLabel = document.getElementById('aisMaxPriceLabel');
                      if(aisMaxPriceLabel) {
                        // aisMaxPriceLabel.innerHTML = maxPriceBox.value + '€';
                        aisMaxPriceLabel.innerHTML = algolia.helpers.getPriceDisplay(currency, parseFloat(maxPriceBox?.value));
                      }
                      
                    }
                  }
                }
              };
  
              const observer = new MutationObserver(callback);
              observer?.observe(observerTarget, config);
            }
          } catch (error) {
            if (
              error
                .toString()
                .includes("TypeError: Cannot read properties of null")
            ) {
              // console.log("div not loaded yet");
            } else {
              // console.log("error while loading custom facets:", error);
            }
          }

          return `<div class="ais-Panel-header-span">Product Type 
            ${chevronHTML}</div>`;
        },
      },
    })(refinementList);

    const vintageConditionPanel = panel({
      templates: {
        header() {
          return `<div class="ais-Panel-header-span">Vintage Condition 
            ${chevronHTML}</div>`;
        },
      },
    })(refinementList);

    const colorPanel = panel({
      templates: {
        header() {
          return `<div class="ais-Panel-header-span">Colour 
            ${chevronHTML}</div>`;
        },
      },
    })(refinementList);

    const shippingCountryPanel = panel({
      templates: {
        header() {
          return `<div class="ais-Panel-header-span">Localisation 
            ${chevronHTML}</div><p>Choose to buy local by filtering your search by country.</p>`;
        },
      },
    })(refinementList);

    // Hits

    let collection_id = '';
    
    let splitted = location.pathname.split('/');
    collection_handle =  splitted[splitted.length - 1];

    
    if(collection_handle != 'search')
    {
      console.log(`collection_handle : ${collection_handle}`)
      await index.search(collection_handle, {filters: `handle:${collection_handle}`, analytics: false}).then(({hits}) => {
        let collection = hits.filter(hit => hit.handle == collection_handle)[0];
        collection = !collection ? hits[0] : collection;
        collection_id = collection?.objectID;
        console.log(`collection_id: ${collection_id}`);
        try{
          const collection_keyword = document.querySelector(".collection_keyword").innerHTML;
          if(collection_keyword) {
            collection_meta_keyword = collection_keyword;
            collection_meta_enabled = true;
          }
          const collection_keyword_fr = document.querySelector('collection_keyword_fr');
          
          if(current_locale == 'fr' && !!collection_keyword_fr)
          {
            collection_meta_keyword = collection_keyword_fr;
          }
        }
        catch(e) {
          console.log(`Error: ${e} with getting collection keyword`);
        }
      });
      if (!collection_id) {
        await index.search(collection_handle, {analytics: false}).then(({hits}) => {
          let collection = hits.filter(hit => hit.handle == collection_handle)[0];
          collection = !collection ? hits[0] : collection;
          collection_id = collection?.objectID;
          try{
            const collection_keyword = document.querySelector(".collection_keyword").innerHTML;
            if(collection_keyword) {
              collection_meta_keyword = collection_keyword;
              collection_meta_enabled = true;
            }
            const collection_keyword_fr = document.querySelector('collection_keyword_fr');
            
            if(current_locale == 'fr' && !!collection_keyword_fr)
            {
              collection_meta_keyword = collection_keyword_fr;
            }
          }
          catch(e) {
            console.log(`Error: ${e} with getting collection keyword`);
          }
        });
      }
    }

    instant.search.addWidgets([
      // instantsearch.widgets.searchBox({
      //   container: '#shopify-section-search-drawer', // update this selector to match your search page
      // }),

      // Dynamic widget test
      instantsearch.widgets.dynamicWidgets({
        container: "#ais-facets",
        widgets: [
          // Price - Range Slider
          (container) =>
            pricePanel({
              container,
              attribute: "price",
              tooltips: false,
              pips: false,
            }),

          // Product Type - Refinement List
          (container) =>
            productTypePanel({ container, attribute: "product_type" }),

          // In stock only - Toogle Refinement
          (container) =>
            toggleRefinement({
              container,
              attribute: "inventory_available",
              cssClasses: {
                label: "ais-Panel-header-span",
                checkbox: "switch",
                checked: "ais-ToggleRefinement-checkbox--checked",
              },
              templates: {
                labelText: "In stock only",
              },
            }),

          // Vintage Condition - Refinement List
          (container) =>
            vintageConditionPanel({
              container,
              attribute: "vintage_condition",
            }),

          // Color - Refinement List
          (container) => colorPanel({ container, attribute: "colour" }),

          // Shipping Country - Refinement List
          (container) =>
            shippingCountryPanel({
              container,
              limit: 4,
              sortBy: ["count:desc", "name:asc"],
              showMore: true,
              showMoreLimit: 100,
              attribute: "meta.custom.shipping_country",
              transformItems(items) {
                return items.map((item) => ({
                  ...item,
                  highlighted: item.highlighted.replace(/[\[\]"]/g, ""),
                }));
              },
            }),
        ],
      }),

      instantsearch.widgets.hits({
        container: "#ais-hits",
        transformItems(items, {results}) {
          const collection_items_count = document.querySelector('.count_products_slider_collection');
          if(collection_items_count)
            collection_items_count.innerHTML = `${results.nbHits || 0} PRODUCTS`;
          return items;
        },
        templates: {
          item(hit, { html, components }) {
            hit = algolia.helpers.localizeHitData(hit);
            return algolia.instantSearchProductTemplate(hit, html, components);
          },
          showMoreText(data, { html }) {
            return html`<span>Show more products</span>`;
          },
        },
      }),

    
      instantsearch.widgets.pagination({
        container: ".algolia-pagination-container",
        padding: 2,
        showFirst: false,
        showLast: false,
        showPrevious: true,
        showNext: true,
        templates: {
          previous: "&#8592 Previous page",
          next: "Load more products",
        },
      }),
       
      instantsearch.widgets.configure(
        collection_handle == "search" ? {
          query: !collectionPageEnabled ? customQuery : '',
          page: statedPage || 0,
          hitsPerPage: 40,
          clickAnalytics: true,
          analyticsTags: [ `${customQuery}` ],
          maxValuesPerFacet: 100,
        } : (
          collection_meta_enabled ? 
          {
            query: collection_meta_keyword,
            page: statedPage || 0,
            hitsPerPage: 40,
            clickAnalytics: true,
            analyticsTags: [ `${collection_meta_keyword}` ],
            maxValuesPerFacet: 100,
          } : {
            filters: collectionPageEnabled ? `collection_ids: ${collection_id}` : '',
            page: statedPage || 0,
            hitsPerPage: 40,
            analytics: false,
            maxValuesPerFacet: 100,
          })
      ),
    ]);

    var sortByElement= document.getElementById('aisSortByDefault');
    if (activeSortOrders.length > 1 && sortByElement) {
 
           
      
        instant.search.addWidgets([
          instantsearch.widgets.sortBy({
              container: '#aisSortByDefault',
              cssClasses: {
                root: 'customSortBy',
                select: [
                  'customSortBySelect',
                  'customSortBySelect--subclass',
                ],
              },
              items: instant.sortOrders,
          }),
        ]);
    }
    var aisStats = document.querySelector('#aisStats');
    if(aisStats) {
      instant.search.addWidgets([
        instantsearch.widgets.stats({
              container: '#aisStats',
              cssClasses: {
                root: 'section',
                text: ['section-stack', 'MyCustomStatsText--subclass'],
              },
              templates: {
                text(data, { html }) {
                  let text = '';
                  // console.log(window.translations);
            
                  if (data.hasManyResults) {
                    text += window.translations.search.results_count?.other?.replace('{{ count }}', data.nbHits)
                    .replace('&quot;{{ terms }}&quot;', data.query);
                    document.title = text;
                  } else if (data.hasOneResult) {
                    text += window.translations.search.results_count?.one?.replace('&quot;{{ terms }}&quot;', data.query);
                  } else {
                    text += window.translations.search.results_count?.zero?.replace('&quot;{{ terms }}&quot;', data.query);
                  }
            
                  return html`<h2 class="h2">${text} </h2>`;
                },
              },
          }),
      ]);
    }

    instant.search.start();

    instant.search.setUiState({   
      algoliaIndexName: {
        query: customQuery
      }
    });

    instant.search.on('error', ({ error }) => {
      console.log('instant error', error);
    });

    instant.search.on('render', () => {       
      performAfterSearchActivity();      
      const collectionDiv = document.querySelector('.shopify-section--main-collection .container');
      const aisPage = document.querySelector('.ais-page');
      if(collectionDiv && aisPage?.offsetHeight > 100){
        collectionDiv.style.minHeight = `${aisPage?.offsetHeight}px`;
        const loadingIndicator = document.querySelector('.loading-state');
        if(loadingIndicator)
          loadingIndicator.style.display = 'none';
      }
      // instant.$results.querySelector('.layout-place-collection-cards-grid').style.display = 'none';
    });

     
    
    function performAfterSearchActivity() {       
      // Add to favourites event - TO-DO: Verify if this is working
      let swymButtonArray = document.querySelectorAll(".swym-button");
      for (let i = 0; i < swymButtonArray.length; i++) {
        swymButtonArray[i]?.addEventListener("click", function () {
          // console.log("swym button clicked");
        });
      }
    }

    
    // Test user token works
    // console.log("userToken", userToken);
    
  });
})(window.algoliasearch);
