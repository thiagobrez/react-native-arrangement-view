import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PagerView, {
  type PagerViewOnPageSelectedEvent,
} from 'react-native-pager-view';
import {
  ArrangementView,
  type ArrangementLayout,
} from 'react-native-arrangement-view';
import { pages } from './book';
import { colors, Page } from './Page';
import { Remote } from './Remote';

/**
 * A book reader built on a pager: one page at a time on a closed device,
 * two-page spreads once the device opens, with the gutter on the hinge, and
 * page controls on the lower half in tabletop.
 *
 * An empty arrangement behind the pager finds where the two pages of a spread
 * go. Where it shows one pane, the pager turns one page at a time. Where it
 * puts the panes side by side, the pager turns whole spreads, each laid out to
 * the panes' widths. The arrangement can't be inside the pager's pages: it
 * splits at the hinge, which stays put on the display, so an arrangement that
 * slides with a page would move its split all the way through the swipe.
 *
 * The pager is itself the secondary pane of an overlay, with the controls as
 * its primary. An overlay only separates its panes at a hinge, and with
 * vertical axes only at a tabletop one: everywhere else the pager keeps the
 * whole display, and the controls, in front of it, stay out of the way.
 */
export function BookReader() {
  // The page being read. In spreads, the left page of the spread.
  const [page, setPage] = useState(0);
  const [spreads, setSpreads] = useState(false);
  // A tabletop hinge gives the controls the lower half. The upper half shows
  // one page at a time, even where it's wide enough for two: a spread there
  // would be too short to read without scrolling.
  const [tabletop, setTabletop] = useState(false);
  const [leftWidth, setLeftWidth] = useState<number>();
  const [rightWidth, setRightWidth] = useState<number>();
  const twoPages = spreads && !tabletop;
  const onArrangementLayoutChange = useCallback(
    ({ secondaryVisible }: ArrangementLayout) => {
      setSpreads(secondaryVisible);
      // The spread an odd page opens to starts on the page before it.
      if (secondaryVisible) setPage((current) => current - (current % 2));
    },
    []
  );
  // What each pager page shows first: every book page, or every left page.
  const starts = pages
    .map((_, index) => index)
    .filter((index) => !twoPages || index % 2 === 0);
  const pager = useRef<PagerView>(null);
  const turn = (target: number, animated: boolean) => {
    const position = starts.indexOf(target - (twoPages ? target % 2 : 0));
    if (animated) pager.current?.setPage(position);
    else pager.current?.setPageWithoutAnimation(position);
  };
  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <ArrangementView
        style={styles.screen}
        arrangement="overlay"
        axes="vertical"
        onArrangementLayoutChange={({ axis }) =>
          setTabletop(axis === 'vertical')
        }
      >
        <ArrangementView.Primary>
          {tabletop && (
            <Remote page={page} count={pages.length} onTurn={turn} />
          )}
        </ArrangementView.Primary>
        <ArrangementView.Secondary>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <ArrangementView
              style={styles.screen}
              axes="horizontal"
              onArrangementLayoutChange={onArrangementLayoutChange}
            >
              <ArrangementView.Primary>
                <View
                  style={styles.screen}
                  onLayout={({ nativeEvent }) =>
                    setLeftWidth(nativeEvent.layout.width)
                  }
                />
              </ArrangementView.Primary>
              <ArrangementView.Secondary>
                <View
                  style={styles.screen}
                  onLayout={({ nativeEvent }) =>
                    setRightWidth(nativeEvent.layout.width)
                  }
                />
              </ArrangementView.Secondary>
            </ArrangementView>
          </View>
          <PagerView
            ref={pager}
            // A new pager for the other page count, opened where reading left off.
            key={tabletop ? 'tabletop' : twoPages ? 'spreads' : 'pages'}
            testID="reader-pager"
            style={styles.screen}
            initialPage={starts.indexOf(page)}
            onPageSelected={({
              nativeEvent: { position },
            }: PagerViewOnPageSelectedEvent) => setPage(starts[position] ?? 0)}
          >
            {starts.map((start) => (
              <View key={start} collapsable={false} style={styles.screen}>
                {twoPages ? (
                  <Spread
                    left={start}
                    leftWidth={leftWidth}
                    rightWidth={rightWidth}
                  />
                ) : (
                  <Page index={start} />
                )}
              </View>
            ))}
          </PagerView>
        </ArrangementView.Secondary>
      </ArrangementView>
    </SafeAreaView>
  );
}

interface SpreadProps {
  /** The left page's index. */
  left: number;
  leftWidth?: number;
  rightWidth?: number;
}

/** Two facing pages, with whatever the panes leave between them at the hinge. */
function Spread({ left, leftWidth, rightWidth }: SpreadProps) {
  return (
    <View style={styles.spread}>
      <View style={[styles.spreadPage, { width: leftWidth || '50%' }]}>
        <Page index={left} gutter />
      </View>
      <View style={[styles.spreadPage, { width: rightWidth || '50%' }]}>
        <Page index={left + 1} gutter />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  spread: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  // As the device unfolds, a width can still be the full display's, so it
  // shrinks, or the hidden pane's 0, so it falls back to half.
  spreadPage: { flexShrink: 1 },
});
