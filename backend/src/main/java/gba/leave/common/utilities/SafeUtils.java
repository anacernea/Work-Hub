package gba.leave.common.utilities;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;

public class SafeUtils {

    public static Boolean safe(Boolean value) {
        return (null == value) ? Boolean.FALSE : value;
    }

    public static Boolean safe(Object value) {
        return (null == value) ? Boolean.FALSE : Boolean.TRUE;
    }

    public static <T> List<T> safeList(List<T> list) {
        return (null == list) ? new ArrayList<T>() : list;
    }

    public static <T> Boolean safeAndNotEmpty(List<T> list) {
        return (null == list || list.isEmpty()) ? false : true;
    }

    public static <T> Boolean safeAndNotEmpty(Collection<T> collection) {
        return (null == collection || collection.isEmpty()) ? false : true;
    }

    public static <T> Boolean safeAndNotEmpty(T[] array) {
        return (null == array || array.length == 0) ? false : true;
    }

    public static <T> Boolean isNullOrEmpty(List<T> list) {
        return (null == list || list.isEmpty()) ? true : false;
    }

    public static <T> Boolean isNullOrEmpty(Collection<T> collection) {
        return (null == collection || collection.isEmpty()) ? true : false;
    }

    public static <K, V> Boolean safeAndNotEmpty(Map<K, V> map) {
        return (null == map || map.isEmpty()) ? false : true;
    }

    public static <K, V> Boolean isNullOrEmpty(Map<K, V> map) {
        return (null == map || map.isEmpty()) ? true : false;
    }

    public static Boolean safeAndNotEmpty(String value) {
        return (null == value || value.isEmpty()) ? false : true;
    }

    public static <T> Boolean isNullOrEmpty(String value) {
        return (null == value|| value.isEmpty()) ? true : false;
    }
    /*
     * check multiple objects for not null
     *
     * returns TRUE if one IS NULL
     */
    public static Boolean checkIfOneIsNull(Object... objects) {
        for (Object obj : objects) {
            if (null == obj)
                return true;
        }
        return false;
    }

    public static Boolean checkIfNoOneIsNull(Object... objects) {
        return !(checkIfOneIsNull(objects));
    }

}