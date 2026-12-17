const CASES=[
 {
  "id": "lighthouse-14479",
  "repo": "GoogleChrome/lighthouse",
  "img": "static/img/cases/GoogleChrome__lighthouse-14479__0.png",
  "title": "Too much precision on the DOM size audit",
  "defect": "In the Lighthouse report, the &quot;Avoid an excessive DOM size&quot; audit has an expanded details table with columns Statistic / Element / Value. Every number in the right-aligned &quot;Value&quot; column shows one decimal place: &quot;2,008.0&quot;, &quot;23.0&quot; and &quot;81.0&quot;. These are counts of elements, depth, and children, so they are always integers and the trailing &quot;.0&quot; is needless precision. By contrast, …",
  "expected": "The Value column shows whole numbers with no decimal part, still using locale thousands separators: - &quot;2,008&quot; for Total DOM Elements - &quot;23&quot; for Maximum DOM Depth - &quot;81&quot; for Maximum Child Elements These should match the header&#x27;s &quot;2,008 elements&quot;. Everything else stays the same: layout, statistic labels, element column (selector, snippet, screenshot) and the header.",
  "assert": "- The dom-size audit output&#x27;s table items have numeric values 2008, 23, 81 (integers), and their rendering produces no decimal part. - Rendering the dom-size details table yields Value cells with text &quot;2,008&quot;, &quot;23&quot; and &quot;81&quot; (en-US), with no &quot;.0&quot;. - No Value cell text in the dom-size table matches /\\.\\d+$/. - The Value column values (or the heading) carry formatting metadata such as numeric granularity 1 so the renderer …"
 },
 {
  "id": "prism-2195",
  "repo": "PrismJS/prism",
  "img": "static/img/cases/PrismJS__prism-2195__0.png",
  "title": "Visual Basic: Comments not highlighting with line continuation",
  "defect": "In the Prism test page (&quot;Result:&quot; panel, with a &quot;Show tokens&quot; checkbox below it), a Visual Basic comment that ends with a line-continuation underscore ( _) is only highlighted as a comment on its first physical line. - Line 1 (&#x27;strDate = ... Locate:&quot;, _) is rendered entirely in the gray comment color, including the trailing _. - Line 2 …",
  "expected": "Both physical lines should be rendered uniformly in the gray comment style, as one comment token. This is because the first line ends with the VB line-continuation sequence (space + _ + newline). Line 2 should contain no string, keyword, operator or number highlighting.",
  "assert": "- When the two-line input above is tokenized with Prism.languages[&#x27;visual-basic&#x27;], the result is exactly one comment token, and its content spans from &#x27;strDate through Type:=2), including the _\\n and the indentation. - No string, keyword, operator or number tokens are produced for any text on line 2 of that input. - In the highlighted HTML for that input, &quot;DATE FIND&quot; and &quot;Short Date&quot; are not wrapped in span.token.string. Instead, they …"
 },
 {
  "id": "prism-2792",
  "repo": "PrismJS/prism",
  "img": "static/img/cases/PrismJS__prism-2792__0.png",
  "title": "Bash ANSI-C quoting highlighting",
  "defect": "The only screenshot is the reporter&#x27;s &quot;how it is supposed to look&quot; reference, taken in zsh with zsh-fast-syntax-highlighting. No image of the broken output is attached. The defect, from the issue text alone: - The highlighter (Bash language, no plugins) renders the ANSI-C quoted string $&#x27;...&#x27; incorrectly. - According to the reporter, the \\n escape sequences inside it &quot;trip&quot; the …",
  "expected": "- String body: The whole $&#x27;module.exports = {...};&#x27; argument is shown in one string color (orange/yellow), running from $&#x27; to the closing &#x27; after };. - Escapes: Each \\n is shown in a distinct color (teal/cyan) that marks it as an escape inside the string. It does not end or break the string. - Inner quoted text: &#x27;eslint:recommended&#x27; and &#x27;vue/no-unused-vars&#x27;: &#x27;error&#x27; appear in the same orange string color. They read …",
  "assert": "- Tokenizing echo $&#x27;a\\nb&#x27; &gt; f with the Bash grammar yields a single string token whose full text is $&#x27;a\\nb&#x27;. The quote does not end at the \\n. - No token outside a string token contains text from inside the $&#x27;...&#x27; body. For example, module.exports, extends, rules, [ and { must not appear as top-level keyword or punctuation tokens. - If escape sub-tokenization is supported, each \\n inside $&#x27;...&#x27; is …"
 },
 {
  "id": "prism-2861",
  "repo": "PrismJS/prism",
  "img": "static/img/cases/PrismJS__prism-2861__0.png",
  "title": "Typescript: Incorrectly identifying attributes as keywords",
  "defect": "In a Prism-highlighted TypeScript interface body, the property name type on the line type?: string; is colored the same red/pink as the keywords export and interface. Prism is treating type as a keyword token even though here it is a property name. The other property names, data and total, are rendered in the default dark text color, as expected.",
  "expected": "type in type?: string; should look like the other property names (data, total): plain or default text, not keyword color. This matches GitHub&#x27;s rendering of the same snippet. export and interface should stay keyword-colored. R&lt;T&gt; should keep its class-name (purple) styling.",
  "assert": "- Tokenizing the snippet with Prism.tokenize(code, Prism.languages.typescript) produces no keyword token whose content is type on the line type?: string;. - In that output, type in type?: string; is plain text, or at least not a keyword, consistent with how data and total are tokenized. - export and interface are still emitted as keyword tokens. - R in interface R&lt;T&gt; is still emitted as a class-name token, or within one. …"
 },
 {
  "id": "next-895",
  "repo": "alibaba-fusion/next",
  "img": "static/img/cases/alibaba-fusion__next-895__0.png",
  "title": "[Nav]iconOnly 模式下未配置icon的项不应出现空白",
  "defect": "- The screenshot shows a narrow, collapsed vertical Nav (iconOnly mode) with a light border and shadow. Items that have an icon show a centered person/user icon. - Items that have no icon render in one of two broken ways: - Some rows show a clipped fragment of their label instead of an icon: &quot;it&quot; in row 2, and &quot;N&quot; …",
  "expected": "- In iconOnly mode, an item, group or SubNav that has no icon configured should not render as a blank row or as a clipped text fragment. - Every entry in the collapsed bar should show some visible, identifiable centered content, so that rows are distinguishable and there are no empty gaps. - Items that do have icons should stay unchanged. - The popup for the bottom SubNav should still …",
  "assert": "- In a Nav with iconOnly, a Nav.Item with a label but no icon renders non-empty visible content inside its item inner wrapper, rather than empty markup. - In iconOnly mode, a no-icon item does not render its full label in a way that overflows or clips: the label is either replaced by alternative content or wrapped in an intentional element. - A Nav.SubNav or popup item without icon in …"
 },
 {
  "id": "carbon-3859",
  "repo": "carbon-design-system/carbon",
  "img": "static/img/cases/carbon-design-system__carbon-3859__0.png",
  "title": "[Link] Add inline link variant",
  "defect": "This is a feature request, not a rendering bug. The Link component has no &quot;inline&quot; variant. The screenshot is the design spec (&quot;spec updated Aug 30&quot;) for that missing variant. The issue states that an inline link is underlined by default, so that blue color is not the only cue that the text is a link. The defect is that …",
  "expected": "- An &quot;Inline link&quot; variant at 14px, using type token $body-long-01. - It is meant for use inside paragraphs and sentences. - It is underlined by default (text-decoration: underline) in enabled, hover and active states. - In the image, the underline is also drawn in disabled and visited states. - Per-state styling: - enabled: color $link-01, underlined. - hover: color $hover-primary-text (blue-70), underlined, pointer cursor. - active: color $text-01 (black …",
  "assert": "- Rendering Link with the inline option adds a distinct inline modifier class alongside the base link class. Without the option, that class is absent. - In the SCSS, the inline modifier sets text-decoration: underline in the default state. - The inline modifier keeps text-decoration: underline under :hover and :active. - The inline :focus style declares outline: 1px solid using $link-01. - The inline :active color uses $text-01, and the …"
 },
 {
  "id": "carbon-8912",
  "repo": "carbon-design-system/carbon",
  "img": "static/img/cases/carbon-design-system__carbon-8912__0.png",
  "title": "[Form: search] Field height is way too small",
  "defect": "- The Search field in the Carbon React &quot;Form&quot; story (components-form--default) renders far too short. - In the screenshot, the input row is a thin grey strip. It holds a magnifier icon and the placeholder &quot;Search&quot;, with a grey underline at the bottom. - The strip is only slightly taller than the placeholder text, with almost no vertical padding. - …",
  "expected": "- The Search field in the Form story should render at a standard Carbon Search height of 40px or 48px, as the reporter expects. - The magnifier icon and placeholder should be vertically centred inside that height. - The label &quot;Search&quot; should still sit above the field, with the grey fill and bottom border unchanged.",
  "assert": "- The Search rendered in the Form default story has a root .bx--search carrying a valid size modifier class: one of bx--search--sm, bx--search--lg or bx--search--xl. The modifier should not be missing, undefined or invalid (for example, not bx--search--undefined). - Rendering &lt;Search labelText=&quot;Search&quot; placeholder=&quot;Search&quot; /&gt; without a size prop applies the default size modifier class, matching Carbon&#x27;s documented default. - The computed height of .bx--search-input in the Form story is 40px …"
 },
 {
  "id": "grommet-2061",
  "repo": "grommet/grommet",
  "img": "static/img/cases/grommet__grommet-2061__0.png",
  "title": "v2 Select search input very small in Safari",
  "defect": "In Safari (first screenshot), the search input at the top of the open Select drop is rendered as a native WebKit search field, not as the styled TextInput: - It is very short. It is roughly a third of the height of the Chrome version: about 35px tall in the screenshot versus about 85px. - Its padding is ignored. - …",
  "expected": "The search input should look the same in Safari as in Chrome: - Full themed padding, so its height is comparable to an option row. - Normal theme font size. - Themed border and radius. - No native WebKit search-field styling. The reporter notes that v1 achieved this with -webkit-appearance: textfield; on &lt;input type=&#x27;search&#x27; /&gt;.",
  "assert": "- When Select has onSearch and is open, the drop contains an &lt;input&gt; with type=&quot;search&quot;. - The styles generated for that search input include -webkit-appearance: textfield (or an equivalent appearance override), for example in the styled-components snapshot CSS. - The search input still receives the themed padding and border declarations, the same as a regular TextInput. - Snapshot tests for Select/TextInput with type search reflect the added appearance rule. - …"
 },
 {
  "id": "openlayers-13860",
  "repo": "openlayers/openlayers",
  "img": "static/img/cases/openlayers__openlayers-13860__0.png",
  "title": "GeoJson Source Error: Uncaught RangeError: Invalid array length",
  "defect": "- Screenshot 1 (browser devtools console): Loading a.geojson into ol.source.Vector with ol.format.GeoJSON throws an uncaught RangeError: Invalid array length. - The error is raised in MultiPolygon.setCoordinates, called from the MultiPolygon constructor. - The constructor is invoked while GeoJSON parses a geometry during readFeatures in the feature loader&#x27;s onload. - Parsing aborts, so the features are never added to the layer. …",
  "expected": "- GeoJSON.readFeatures on this file should not throw. - It should return features with MultiPolygon geometries. - The vector layer should render filled polygons matching the QGIS view: - a large shape in the lower-left; - a large shape across the top-right running down the right edge; - many holes (interior rings), small islands and tiny fragments.",
  "assert": "- new GeoJSON().readFeatures(&lt;a.geojson content&gt;) must not throw, and must return a non-empty feature array. - Each returned MultiPolygon geometry must satisfy: - getType() === &#x27;MultiPolygon&#x27;; - getFlatCoordinates().length is a finite integer; - that length equals the sum of all ring vertex counts times the stride. - new MultiPolygon(coords) must not throw for every coordinate array present in the file, including atypical structures such as an empty polygon or empty ring …"
 }
];
const g=document.getElementById('gallery'), d=document.getElementById('detail');
function show(k){ const c=CASES[k];
  document.querySelectorAll('.thumb').forEach((e,j)=>e.classList.toggle('active',j===k));
  d.innerHTML=`<div><img src="${c.img}" alt="Issue screenshot of ${c.id}"><div class="caption">${c.repo} · ${c.id}</div></div>
  <div><div class="k">Issue title</div><div>${c.title}</div>
  <div class="k">Observed defect</div><div>${c.defect}</div>
  <div class="k">Expected appearance</div><div>${c.expected}</div>
  <div class="k">Checkable assertions</div><div>${c.assert}</div></div>`; }
CASES.forEach((c,k)=>{ const e=document.createElement('div'); e.className='thumb';
  e.innerHTML=`<img src="${c.img}" alt="${c.id}"><div>${c.id}</div>`; e.onclick=()=>show(k); g.appendChild(e); });
show(0);
