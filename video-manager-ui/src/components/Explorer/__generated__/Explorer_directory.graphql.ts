/**
 * @generated SignedSource<<9117a8e3bdf45e36f114fc856096d5d1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { Fragment, ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type Explorer_directory$data = {
  readonly children: ReadonlyArray<{
    readonly __typename: string;
    readonly id?: string;
    readonly " $fragmentSpreads": FragmentRefs<"Folder" | "VideoFragment">;
  }>;
  readonly id: string;
  readonly " $fragmentType": "Explorer_directory";
};
export type Explorer_directory$key = {
  readonly " $data"?: Explorer_directory$data;
  readonly " $fragmentSpreads": FragmentRefs<"Explorer_directory">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = [
  (v0/*: any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "Explorer_directory",
  "selections": [
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "children",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "__typename",
          "storageKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v1/*: any*/),
          "type": "Video",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v1/*: any*/),
          "type": "Directory",
          "abstractKey": null
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "VideoFragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "Folder"
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Directory",
  "abstractKey": null
};
})();

(node as any).hash = "de4ab68ea8cb3b2f27e7df083ad13135";

export default node;
