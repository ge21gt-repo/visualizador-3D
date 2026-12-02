/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from 'react';
import moment from 'moment';
import vis from 'vis/dist/vis-timeline-graph2d.min';
import 'vis/dist/vis-timeline-graph2d.min.css';
import { differenceBy, keys, intersectionBy, each, omit, assign } from 'lodash';

interface CustomTimes {
    [id: string]: Date;
}

interface TimelineSliderProps {
    items?: any[];
    rangeItems?: any[];
    groups?: any[];
    options?: any;
    selectionOptions?: any;
    selection?: any[];
    customTimes?: CustomTimes;
    animate?: boolean | object;
    currentTime?: string | Date | number;
    readOnly?: boolean;
    timelineLayers?: any[];
    onMouseOutHandler?: () => void;
    [event: string]: any;
}

const TimelineSlider: React.FC<TimelineSliderProps> = ({
    items = [],
    rangeItems = [],
    groups = [],
    options = {},
    selection = [],
    selectionOptions = {},
    customTimes = {},
    animate = true,
    currentTime,
    readOnly = false,
    timelineLayers = [],
    onMouseOutHandler,
    ...eventHandlers
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const timelineRef = useRef<vis.Timeline | null>(null);

    useEffect(() => {
        if (containerRef.current) {
            timelineRef.current = new vis.Timeline(containerRef.current, undefined, options);
            Object.keys(eventHandlers).forEach(event => {
                timelineRef.current!.on(event, eventHandlers[event]);
            });
            init();
        }
        return () => {
            timelineRef.current?.destroy();
        };
    }, [eventHandlers, options]);

    useEffect(() => {
        init();
    }, []);

    const setAllItems = (items: any[]) => {
        timelineRef.current?.setItems([...items, ...rangeItems]);
    };

    const setItems = (items: any[]) => {
        if ((items.length || 0) + (rangeItems.length || 0) > 0) {
            if (!timelineRef.current?.initialFitDone) {
                setAllItems(items);
                timelineRef.current?.emit('changed');
            } else {
                setAllItems(items);
            }
        } else if (timelineRef.current?.initialRangeChangeDone) {
            setAllItems(items);
        }
    };

    const init = () => {
        if (!timelineRef.current) return;
        let timelineOptions = options;
        if (animate) {
            timelineOptions = omit(options, 'start', 'end');
            if (options.start && options.end) {
                timelineRef.current.setWindow(options.start, options.end, { animation: animate });
            } else {
                timelineRef.current.setWindow(moment().subtract(1, 'month'), moment().add(1, 'month'), { animation: animate });
            }
        }
        timelineRef.current.setOptions(timelineOptions);
        
        // const updatedGroups = visibleTimelineLayers(groups, timelineLayers);
        // if (updatedGroups.length > 0) {
        //     const groupsDataset = new vis.DataSet(updatedGroups);
        //     timelineRef.current.setGroups(groupsDataset);
        // }
        setItems(items);
        timelineRef.current.setSelection(selection, selectionOptions);
        if (currentTime) {
            timelineRef.current.setCurrentTime(currentTime);
        }

    };

    return <div ref={containerRef} className={readOnly ? 'read-only-timeline' : ''} onMouseOut={onMouseOutHandler} />;
};

export default TimelineSlider;
