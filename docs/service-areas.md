# Wipely service areas

The postcodes Wipely services. **[`src/data/postalcode.json`](../src/data/postalcode.json) is the source of truth:**
the booking page (`src/pages/Book.tsx`) and the homepage postcode check (`src/pages/Home.tsx`)
accept only the postcodes in that file. This document is for people. Suburb names are a guide;
a postcode often covers more suburbs than listed.

**83 postcodes** · last updated 16 December 2026 (added South Yarra, Toorak, Armadale, St Kilda,
Elwood, Fitzroy, Collingwood, Abbotsford, Clifton Hill, Footscray, Kensington).

## Keep these three in sync

When a service area changes, update all three together:

1. `src/data/postalcode.json`: what the booking form accepts.
2. This file.
3. **Google Ads → Campaign → Locations** (pasted in bulk; see [the list below](#google-ads-location-list)).
   An ad shown in a postcode the booking form rejects is a paid click that can never convert.

## Postcodes by area

### CBD and inner city
| Postcode | Suburbs |
|---|---|
| 3000 | Melbourne CBD |
| 3001 | Melbourne (PO boxes; can't be targeted in Google Ads) |
| 3002 | East Melbourne |
| 3003 | West Melbourne |
| 3004 | Melbourne (St Kilda Road) |
| 3006 | Southbank |
| 3008 | Docklands |

### Inner north and west
| Postcode | Suburbs |
|---|---|
| 3011 | Footscray, Seddon |
| 3012 | West Footscray, Kingsville, Maidstone, Brooklyn, Tottenham |
| 3031 | Kensington, Flemington |
| 3051 | North Melbourne |
| 3052 | Parkville |
| 3053 | Carlton |
| 3054 | Carlton North, Princes Hill |
| 3065 | Fitzroy |
| 3066 | Collingwood |
| 3067 | Abbotsford |
| 3068 | Clifton Hill, Fitzroy North |

### Inner east (Boroondara, Manningham, Whitehorse)
| Postcode | Suburbs |
|---|---|
| 3101 | Kew |
| 3102 | Kew East |
| 3103 | Balwyn, Deepdene |
| 3104 | Balwyn North |
| 3105 | Bulleen |
| 3106 | Templestowe |
| 3107 | Templestowe Lower |
| 3108 | Doncaster |
| 3109 | Doncaster East |
| 3111 | Donvale |
| 3113 | Warrandyte |
| 3114 | Park Orchards |
| 3121 | Richmond, Burnley, Cremorne |
| 3122 | Hawthorn |
| 3123 | Hawthorn East |
| 3124 | Camberwell |
| 3125 | Burwood |
| 3127 | Surrey Hills, Mont Albert |
| 3128 | Box Hill |
| 3129 | Box Hill North, Mont Albert North |

### Outer east (Maroondah, Knox)
| Postcode | Suburbs |
|---|---|
| 3130 | Blackburn |
| 3131 | Nunawading, Forest Hill |
| 3132 | Mitcham |
| 3133 | Vermont |
| 3134 | Ringwood |
| 3135 | Ringwood East |
| 3136 | Croydon |
| 3137 | Kilsyth |
| 3138 | Mooroolbark |
| 3151 | Burwood East |
| 3152 | Wantirna |
| 3153 | Bayswater |
| 3154 | The Basin |
| 3155 | Boronia |
| 3156 | Ferntree Gully |

### South-east (Stonnington, Monash, Glen Eira, Greater Dandenong, Knox)
| Postcode | Suburbs |
|---|---|
| 3141 | South Yarra |
| 3142 | Toorak |
| 3143 | Armadale |
| 3144 | Malvern |
| 3145 | Malvern East, Caulfield East |
| 3146 | Glen Iris |
| 3147 | Ashburton, Ashwood |
| 3148 | Chadstone |
| 3149 | Mount Waverley |
| 3150 | Glen Waverley, Wheelers Hill |
| 3162 | Caulfield |
| 3163 | Carnegie, Murrumbeena, Glen Huntly |
| 3165 | Bentleigh East |
| 3166 | Oakleigh, Hughesdale |
| 3167 | Oakleigh South |
| 3168 | Clayton, Notting Hill |
| 3170 | Mulgrave |
| 3171 | Springvale |
| 3172 | Dingley Village, Springvale South |
| 3173 | Keysborough |
| 3175 | Dandenong |
| 3178 | Rowville |
| 3179 | Scoresby |

### Bayside and inner south
| Postcode | Suburbs |
|---|---|
| 3181 | Prahran, Windsor |
| 3182 | St Kilda |
| 3183 | St Kilda East, Balaclava |
| 3184 | Elwood |
| 3185 | Elsternwick |
| 3186 | Brighton |
| 3187 | Brighton East |

## Google Ads location list

Paste into **Campaign settings → Locations → Advanced search → Bulk locations** (country: Australia),
then choose **Target all** and set **Location options → Presence: people in or regularly in your
targeted locations**. 3001 is left out because it's a PO box postcode.

```
3000
3002
3003
3004
3006
3008
3011
3012
3031
3051
3052
3053
3054
3065
3066
3067
3068
3101
3102
3103
3104
3105
3106
3107
3108
3109
3111
3113
3114
3121
3122
3123
3124
3125
3127
3128
3129
3130
3131
3132
3133
3134
3135
3136
3137
3138
3141
3142
3143
3144
3145
3146
3147
3148
3149
3150
3151
3152
3153
3154
3155
3156
3162
3163
3165
3166
3167
3168
3170
3171
3172
3173
3175
3178
3179
3181
3182
3183
3184
3185
3186
3187
```
